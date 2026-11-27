import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado } from '../../dominio';
import type { FiltroListarProblemasSanitarios } from '../../dominio';
import type { ConsultaProblemasSanitariosPuerto, RespuestaPaginada } from '../puertos';
import { TOKEN_CONSULTA_PROBLEMAS_SANITARIOS } from '../puertos';
import type { ProblemaSanitarioLectura } from '../modelos-lectura';

@Injectable()
export class ListarProblemasSanitariosCasoDeUso {
    constructor(
        @Inject(TOKEN_CONSULTA_PROBLEMAS_SANITARIOS)
        private readonly consultaProblemas: ConsultaProblemasSanitariosPuerto,
    ) {}

    async ejecutar(
        filtro: FiltroListarProblemasSanitarios,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaPaginada<ProblemaSanitarioLectura>> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        return this.consultaProblemas.listar(empresaId, filtro);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-007') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para listar problemas sanitarios.');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
