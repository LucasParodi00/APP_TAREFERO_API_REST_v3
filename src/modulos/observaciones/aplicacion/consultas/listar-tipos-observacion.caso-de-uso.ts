import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado } from '../../dominio';
import type { ConsultaTiposObservacionPuerto, FiltroListarTiposObservacion, RespuestaPaginada } from '../puertos';
import { TOKEN_CONSULTA_TIPOS_OBSERVACION } from '../puertos';
import type { TipoObservacionLectura } from '../modelos-lectura';

@Injectable()
export class ListarTiposObservacionCasoDeUso {
    constructor(
        @Inject(TOKEN_CONSULTA_TIPOS_OBSERVACION)
        private readonly consultaPuerto: ConsultaTiposObservacionPuerto,
    ) {}

    async ejecutar(
        filtro: FiltroListarTiposObservacion,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaPaginada<TipoObservacionLectura>> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;
        return this.consultaPuerto.listar(empresaId, filtro);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-001') ||
            contexto?.permisos?.includes('OBS-UC-006') ||
            contexto?.permisos?.includes('OBS-UC-010') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para listar tipos de observación.');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
