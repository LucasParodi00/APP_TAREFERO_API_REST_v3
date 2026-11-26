import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { RELOJ } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado, ErrorObservacionNoEncontrada } from '../../dominio';
import type { RepositorioObservaciones } from '../../dominio';
import type { ProveedorLaboresPuerto } from '../puertos';
import { TOKEN_REPOSITORIO_OBSERVACIONES, TOKEN_PROVEEDOR_LABORES } from '../puertos';
import type { OrdenLaborGeneradaLectura } from '../modelos-lectura';

export interface ComandoGenerarOrdenLabor {
    observacionId: string;
    tipoLaborId: string;
    descripcion?: string;
    fechaTentativaInicio?: string;
    campaniaIdSeleccionada?: string;
}

@Injectable()
export class GenerarOrdenLaborDesdeObservacionCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_OBSERVACIONES)
        private readonly repositorioObs: RepositorioObservaciones,
        @Inject(TOKEN_PROVEEDOR_LABORES)
        private readonly proveedorLabores: ProveedorLaboresPuerto,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoGenerarOrdenLabor, contexto: ContextoSolicitud): Promise<OrdenLaborGeneradaLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const obs = await this.repositorioObs.obtenerPorId(comando.observacionId, empresaId);
        if (!obs) {
            throw new ErrorObservacionNoEncontrada(comando.observacionId);
        }

        const momento = this.reloj.ahora();
        const cuentaId = contexto.actorId || 'sistema';

        // OBS-BR-021: Entrega a LAB los datos disponibles; LAB resuelve campaña y crea la orden
        const resultadoLabor = await this.proveedorLabores.generarOrdenLabor({
            empresaId,
            observacionId: obs.id,
            tipoLaborId: comando.tipoLaborId,
            urgencia: obs.urgencia,
            nota: comando.descripcion || obs.nota,
            chacraId: obs.chacraId,
            loteId: obs.loteId,
            implantacionId: obs.implantacionId,
            fechaTentativaInicio: comando.fechaTentativaInicio,
            campaniaIdSeleccionada: comando.campaniaIdSeleccionada,
            solicitanteCuentaId: cuentaId,
        });

        // OBS-BR-020: La observación pasa a EN_ATENCION sin copiar datos de la orden
        obs.marcarEnAtencion(momento);
        await this.repositorioObs.guardar(obs);

        return resultadoLabor;
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-012') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para generar órdenes de labor desde observaciones (OBS-UC-012).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
