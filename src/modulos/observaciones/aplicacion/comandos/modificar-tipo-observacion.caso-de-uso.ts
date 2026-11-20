import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { RELOJ } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado, ErrorTipoObservacionNoEncontrado } from '../../dominio';
import type { RepositorioTiposObservacion } from '../../dominio';
import { TOKEN_REPOSITORIO_TIPOS_OBSERVACION } from '../puertos';
import type { TipoObservacionLectura } from '../modelos-lectura';

export interface ComandoModificarTipoObservacion {
    id: string;
    nombre: string;
    descripcion?: string | null;
}

@Injectable()
export class ModificarTipoObservacionCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_TIPOS_OBSERVACION)
        private readonly repositorio: RepositorioTiposObservacion,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoModificarTipoObservacion, contexto: ContextoSolicitud): Promise<TipoObservacionLectura> {
        this.verificarPermiso(contexto);

        const empresaId = contexto.empresaId!;
        const tipo = await this.repositorio.obtenerPorId(comando.id, empresaId);
        if (!tipo) {
            throw new ErrorTipoObservacionNoEncontrado(comando.id);
        }

        const ahora = this.reloj.ahora();
        tipo.modificar(comando.nombre, comando.descripcion, ahora);

        await this.repositorio.guardar(tipo);

        return {
            id: tipo.id,
            empresaId: tipo.empresaId,
            nombre: tipo.nombre,
            descripcion: tipo.descripcion,
            clasificacion: tipo.clasificacion,
            estado: tipo.estado,
            creadoEn: tipo.creadoEn,
            actualizadoEn: tipo.actualizadoEn,
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto?.permisos?.includes('OBS-UC-001') || contexto?.roles?.includes('ADMINISTRADOR');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para administrar tipos de observación (OBS-UC-001).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
