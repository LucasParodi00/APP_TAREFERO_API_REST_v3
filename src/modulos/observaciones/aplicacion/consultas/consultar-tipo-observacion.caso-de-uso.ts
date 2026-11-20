import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado, ErrorTipoObservacionNoEncontrado } from '../../dominio';
import type { ConsultaTiposObservacionPuerto } from '../puertos';
import { TOKEN_CONSULTA_TIPOS_OBSERVACION } from '../puertos';
import type { TipoObservacionLectura } from '../modelos-lectura';

export interface ParametrosConsultarTipoObservacion {
    id: string;
}

@Injectable()
export class ConsultarTipoObservacionCasoDeUso {
    constructor(
        @Inject(TOKEN_CONSULTA_TIPOS_OBSERVACION)
        private readonly consultaPuerto: ConsultaTiposObservacionPuerto,
    ) {}

    async ejecutar(params: ParametrosConsultarTipoObservacion, contexto: ContextoSolicitud): Promise<TipoObservacionLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const tipo = await this.consultaPuerto.consultarPorId(empresaId, params.id);
        if (!tipo) {
            throw new ErrorTipoObservacionNoEncontrado(params.id);
        }

        return tipo;
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-001') ||
            contexto?.permisos?.includes('OBS-UC-006') ||
            contexto?.permisos?.includes('OBS-UC-010') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para consultar tipos de observación.');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
