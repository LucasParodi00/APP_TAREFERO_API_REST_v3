export const TOKEN_PROVEEDOR_INVENTARIO = Symbol('TOKEN_PROVEEDOR_INVENTARIO');

export interface ItemConsumoInventarioDto {
    consumoId: string;
    articuloId: string;
    almacenId: string;
    partidaId?: string | null;
    cantidad: number;
    unidadId: string;
}

export interface ResultadoProcesamientoConsumoDto {
    consumoId: string;
    aprobado: boolean;
    motivoRechazo?: string | null;
}

export interface ProveedorInventarioPuerto {
    confirmarConsumos(
        empresaId: string,
        ejecucionId: string,
        consumos: ItemConsumoInventarioDto[],
    ): Promise<ResultadoProcesamientoConsumoDto[]>;
}
