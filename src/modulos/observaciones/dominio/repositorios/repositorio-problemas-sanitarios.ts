import { ProblemaSanitario } from '../agregados/problema-sanitario';
import { EstadoTipoObservacion } from '../enumeraciones';

export const REPOSITORIO_PROBLEMAS_SANITARIOS = Symbol('REPOSITORIO_PROBLEMAS_SANITARIOS');

export interface FiltroListarProblemasSanitarios {
    cultivoId?: string;
    estado?: EstadoTipoObservacion;
    limite?: number;
    desplazamiento?: number;
}

export interface RepositorioProblemasSanitarios {
    guardar(problema: ProblemaSanitario): Promise<void>;
    obtenerPorId(empresaId: string, id: string): Promise<ProblemaSanitario | null>;
    buscarPorNombre(empresaId: string, nombre: string): Promise<ProblemaSanitario | null>;
    listarPorEmpresa(empresaId: string, filtro?: FiltroListarProblemasSanitarios): Promise<ProblemaSanitario[]>;
    contarPorEmpresa(empresaId: string, filtro?: FiltroListarProblemasSanitarios): Promise<number>;
}
