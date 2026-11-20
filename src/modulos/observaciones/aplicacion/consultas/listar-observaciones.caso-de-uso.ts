import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado } from '../../dominio';
import type { ConsultaObservacionesPuerto, FiltroListarObservaciones, RespuestaPaginada } from '../puertos';
import { TOKEN_CONSULTA_OBSERVACIONES } from '../puertos';
import type { ObservacionResumenLectura } from '../modelos-lectura';

@Injectable()
export class ListarObservacionesCasoDeUso {
    constructor(
        @Inject(TOKEN_CONSULTA_OBSERVACIONES)
        private readonly consultaPuerto: ConsultaObservacionesPuerto,
    ) {}

    async ejecutar(
        filtro: FiltroListarObservaciones,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaPaginada<ObservacionResumenLectura>> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        return this.consultaPuerto.listar(empresaId, filtro);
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
