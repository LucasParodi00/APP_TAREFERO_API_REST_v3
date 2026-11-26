import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { RELOJ } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado, ErrorObservacionNoEncontrada } from '../../dominio';
import type { RepositorioObservaciones } from '../../dominio';
import type { ConsultaObservacionesPuerto } from '../puertos';
import { TOKEN_REPOSITORIO_OBSERVACIONES, TOKEN_CONSULTA_OBSERVACIONES } from '../puertos';
import type { ObservacionDetalleLectura } from '../modelos-lectura';

export interface ComandoResolverObservacion {
    observacionId: string;
    motivo: string;
    versionEsperada?: number;
}

@Injectable()
export class ResolverObservacionCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_OBSERVACIONES)
        private readonly repositorioObs: RepositorioObservaciones,
        @Inject(TOKEN_CONSULTA_OBSERVACIONES)
        private readonly consultaObs: ConsultaObservacionesPuerto,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoResolverObservacion, contexto: ContextoSolicitud): Promise<ObservacionDetalleLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const obs = await this.repositorioObs.obtenerPorId(comando.observacionId, empresaId);
        if (!obs) {
            throw new ErrorObservacionNoEncontrada(comando.observacionId);
        }

        const momento = this.reloj.ahora();
        const actorId = contexto.actorId || 'sistema';

        // OBS-BR-022 y OBS-BR-024: Resolución explícita con motivo y control de versiones
        obs.resolver({
            motivo: comando.motivo,
            actorId,
            versionEsperada: comando.versionEsperada,
            actualizadoEn: momento,
        });

        await this.repositorioObs.guardar(obs);

        const detalle = await this.consultaObs.consultarPorId(empresaId, obs.id);
        if (detalle) {
            return detalle;
        }

        return {
            id: obs.id,
            empresaId: obs.empresaId,
            tipoObservacionId: obs.tipoObservacionId,
            tipoObservacionNombre: 'Observación Resuelta',
            nota: obs.nota,
            urgencia: obs.urgencia,
            estado: obs.estado,
            momentoObservado: obs.observadoEn,
            registradoPorCuentaId: obs.registradoPorCuentaId,
            empleadoObservadorId: obs.observadoPorEmpleadoId,
            chacraId: obs.chacraId,
            loteId: obs.loteId,
            implantacionId: obs.implantacionId,
            puntoGeografico: obs.puntoGeografico
                ? { latitud: obs.puntoGeografico.latitud, longitud: obs.puntoGeografico.longitud }
                : null,
            descripcionUbicacion: obs.ubicacionDescripcion,
            periodoFenologicoId: obs.periodoFenologicoId,
            version: obs.version,
            creadoEn: obs.creadoEn,
            actualizadoEn: obs.actualizadoEn,
            motivoResolucion: obs.motivoResolucion,
            evidencias: [],
            historialVersiones: [],
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-013') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para resolver observaciones (OBS-UC-013).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
