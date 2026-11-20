export const TOKEN_RESOLVEDOR_LOTE_PUBLICO = Symbol('ResolvedorLotePublico');

export interface LotePublico {
    id: string;
    empresaId: string;
    chacraId: string;
    codigo: string;
    estado: 'ACTIVO' | 'INACTIVO';
    superficieOficialHectareas: number | null;
}

export interface ResolvedorLotePublico {
    resolverPorId(loteId: string): Promise<LotePublico | null>;
}
