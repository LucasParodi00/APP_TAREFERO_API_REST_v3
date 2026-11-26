export const VALIDADOR_TERRITORIO_COSECHA = Symbol('VALIDADOR_TERRITORIO_COSECHA');

export interface ValidadorTerritorioCosechaPuerto {
    validarLoteYChacra(loteId: string, chacraId: string, empresaId: string): Promise<void>;
}
