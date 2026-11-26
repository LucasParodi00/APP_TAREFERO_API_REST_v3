import { PeriodoFenologico } from '../agregados/periodo-fenologico';

export const REPOSITORIO_PERIODOS_FENOLOGICOS = Symbol('REPOSITORIO_PERIODOS_FENOLOGICOS');

export interface RepositorioPeriodosFenologicos {
    guardar(periodo: PeriodoFenologico): Promise<void>;
    obtenerPorId(empresaId: string, id: string): Promise<PeriodoFenologico | null>;
    buscarVigentePorImplantacion(empresaId: string, implantacionId: string): Promise<PeriodoFenologico | null>;
    listarPorImplantacion(empresaId: string, implantacionId: string): Promise<PeriodoFenologico[]>;
}
