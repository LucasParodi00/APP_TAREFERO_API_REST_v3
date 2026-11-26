import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { RELOJ } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado, ErrorProblemaSanitarioNoEncontrado } from '../../dominio';
import type { RepositorioProblemasSanitarios } from '../../dominio';
import { TOKEN_REPOSITORIO_PROBLEMAS_SANITARIOS } from '../puertos';
import type { ProblemaSanitarioLectura } from '../modelos-lectura';

export interface ComandoModificarProblemaSanitario {
    id: string;
    nombre: string;
    descripcion?: string | null;
    cultivoIds: string[];
}

@Injectable()
export class ModificarProblemaSanitarioCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_PROBLEMAS_SANITARIOS)
        private readonly repositorioProblemas: RepositorioProblemasSanitarios,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoModificarProblemaSanitario, contexto: ContextoSolicitud): Promise<ProblemaSanitarioLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const problema = await this.repositorioProblemas.obtenerPorId(empresaId, comando.id);
        if (!problema) {
            throw new ErrorProblemaSanitarioNoEncontrado(comando.id);
        }

        const momento = this.reloj.ahora();
        problema.modificar(comando.nombre, comando.descripcion ?? null, comando.cultivoIds, momento);

        await this.repositorioProblemas.guardar(problema);

        return {
            id: problema.id,
            empresaId: problema.empresaId,
            nombre: problema.nombre,
            descripcion: problema.descripcion,
            cultivoIds: [...problema.cultivoIds],
            estado: problema.estado,
            creadoEn: problema.creadoEn,
            actualizadoEn: problema.actualizadoEn,
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto?.permisos?.includes('OBS-UC-007') || contexto?.roles?.includes('ADMINISTRADOR');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para modificar problemas sanitarios.');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
