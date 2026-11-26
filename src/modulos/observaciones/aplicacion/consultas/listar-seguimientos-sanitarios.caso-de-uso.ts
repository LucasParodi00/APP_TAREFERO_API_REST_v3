import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado } from '../../dominio';
import type { ConsultaSeguimientosSanitariosPuerto } from '../puertos';
import { TOKEN_CONSULTA_SEGUIMIENTOS_SANITARIOS } from '../puertos';
import type { SeguimientoSanitarioLectura } from '../modelos-lectura';

@Injectable()
export class ListarSeguimientosSanitariosCasoDeUso {
    constructor(
        @Inject(TOKEN_CONSULTA_SEGUIMIENTOS_SANITARIOS)
        private readonly consultaSeguimientos: ConsultaSeguimientosSanitariosPuerto,
    ) {}

    async ejecutar(observacionId: string, contexto: ContextoSolicitud): Promise<SeguimientoSanitarioLectura[]> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        return this.consultaSeguimientos.listarPorObservacion(empresaId, observacionId);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-009') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para listar seguimientos sanitarios.');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
