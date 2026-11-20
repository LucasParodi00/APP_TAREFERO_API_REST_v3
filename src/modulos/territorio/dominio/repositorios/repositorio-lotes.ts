import type { Lote } from '../agregados/lote';

export const TOKEN_REPOSITORIO_LOTES = Symbol('RepositorioLotes');

export interface RepositorioLotes {
    guardar(lote: Lote): Promise<void>;
    buscarPorId(id: string, empresaId: string): Promise<Lote | null>;
    existePorCodigoEnChacra(chacraId: string, codigoNormalizado: string, excluirLoteId?: string): Promise<boolean>;
}
