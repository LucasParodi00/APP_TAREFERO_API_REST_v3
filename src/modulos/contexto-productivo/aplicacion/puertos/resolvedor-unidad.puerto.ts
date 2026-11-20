export const TOKEN_RESOLVEDOR_UNIDAD = Symbol('TOKEN_RESOLVEDOR_UNIDAD');

export interface InfoUnidadLectura {
    id: string;
    codigo: string;
    simbolo: string;
    magnitud: string;
    activa: boolean;
}

export interface ResolvedorUnidad {
    resolverPorId(unidadId: string): Promise<InfoUnidadLectura | null>;
}
