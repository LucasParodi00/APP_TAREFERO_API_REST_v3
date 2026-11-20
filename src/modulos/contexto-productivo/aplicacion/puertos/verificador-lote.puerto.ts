export const TOKEN_VERIFICADOR_LOTE = Symbol('TOKEN_VERIFICADOR_LOTE');

export interface VerificadorLote {
    verificarLoteActivoDeEmpresa(loteId: string, empresaId: string): Promise<boolean>;
}
