export const VALIDADOR_CONTEXTO_PRODUCTIVO_COSECHA = Symbol('VALIDADOR_CONTEXTO_PRODUCTIVO_COSECHA');

export interface ValidadorContextoProductivoCosechaPuerto {
    validarContextoProductivo(
        implantacionId: string,
        cicloProductivoId: string,
        loteId: string,
        empresaId: string,
    ): Promise<void>;
}
