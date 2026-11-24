export const TOKEN_SERVICIO_LOTES_TERRITORIO = Symbol('TOKEN_SERVICIO_LOTES_TERRITORIO');

export interface InformacionLoteTerritorio {
    id: string;
    empresaId: string;
    chacraId: string;
    codigo: string;
    activo: boolean;
    superficieOficialHectareas: number | null;
}

export interface ServicioLotesTerritorio {
    obtenerLote(loteId: string, empresaId: string): Promise<InformacionLoteTerritorio | null>;
}
