import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado, ErrorProblemaSanitarioNoEncontrado } from '../../dominio';
import type { ConsultaProblemasSanitariosPuerto } from '../puertos';
import { TOKEN_CONSULTA_PROBLEMAS_SANITARIOS } from '../puertos';
import type { ProblemaSanitarioLectura } from '../modelos-lectura';

@Injectable()
export class ConsultarProblemaSanitarioCasoDeUso {
    constructor(
        @Inject(TOKEN_CONSULTA_PROBLEMAS_SANITARIOS)
        private readonly consultaProblemas: ConsultaProblemasSanitariosPuerto,
    ) {}

    async ejecutar(id: string, contexto: ContextoSolicitud): Promise<ProblemaSanitarioLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const problema = await this.consultaProblemas.consultarPorId(empresaId, id);
        if (!problema) {
            throw new ErrorProblemaSanitarioNoEncontrado(id);
        }

        return problema;
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-007') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para consultar el problema sanitario.');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
