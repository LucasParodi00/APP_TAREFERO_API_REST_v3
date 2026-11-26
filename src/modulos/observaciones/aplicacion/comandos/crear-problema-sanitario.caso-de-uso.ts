import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import { ProblemaSanitario, ErrorAccesoDenegado, ErrorProblemaSanitarioInvalido } from '../../dominio';
import type { RepositorioProblemasSanitarios } from '../../dominio';
import { TOKEN_REPOSITORIO_PROBLEMAS_SANITARIOS } from '../puertos';
import type { ProblemaSanitarioLectura } from '../modelos-lectura';

export interface ComandoCrearProblemaSanitario {
    nombre: string;
    descripcion?: string | null;
    cultivoIds: string[];
}

@Injectable()
export class CrearProblemaSanitarioCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_PROBLEMAS_SANITARIOS)
        private readonly repositorioProblemas: RepositorioProblemasSanitarios,
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorId: GeneradorIdentificadores,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoCrearProblemaSanitario, contexto: ContextoSolicitud): Promise<ProblemaSanitarioLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const existente = await this.repositorioProblemas.buscarPorNombre(empresaId, comando.nombre);
        if (existente) {
            throw new ErrorProblemaSanitarioInvalido(
                `Ya existe un problema sanitario con el nombre "${comando.nombre}" en la empresa.`,
            );
        }

        const id = this.generadorId.generar();
        const momento = this.reloj.ahora();

        const problema = ProblemaSanitario.crear({
            id,
            empresaId,
            nombre: comando.nombre,
            descripcion: comando.descripcion,
            cultivoIds: comando.cultivoIds,
            creadoEn: momento,
        });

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
            throw new ErrorAccesoDenegado('No posee permisos para configurar problemas sanitarios.');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
