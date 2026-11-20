import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado, ErrorObservacionNoEncontrada } from '../../dominio';
import type { ConsultaObservacionesPuerto } from '../puertos';
import { TOKEN_CONSULTA_OBSERVACIONES } from '../puertos';
import type { ObservacionDetalleLectura } from '../modelos-lectura';

export interface ParametrosConsultarObservacion {
    id: string;
}

@Injectable()
export class ConsultarObservacionCasoDeUso {
    constructor(
        @Inject(TOKEN_CONSULTA_OBSERVACIONES)
        private readonly consultaPuerto: ConsultaObservacionesPuerto,
    ) {}

    async ejecutar(params: ParametrosConsultarObservacion, contexto: ContextoSolicitud): Promise<ObservacionDetalleLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const obs = await this.consultaPuerto.consultarPorId(empresaId, params.id);
        if (!obs) {
            throw new ErrorObservacionNoEncontrada(params.id);
        }

        return obs;
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-010') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para consultar observaciones (OBS-UC-010).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
