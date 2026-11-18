export const RESOLVEDOR_CHACRA = Symbol('RESOLVEDOR_CHACRA');

export interface ChacraAcceso {
    id: string;
    empresaId: string;
    estado: string;
}

export interface ResolvedorChacra {
    resolverPorId(chacraId: string): Promise<ChacraAcceso | null>;
}
