export const TOKEN_PROVEEDOR_TERRITORIO = Symbol('TOKEN_PROVEEDOR_TERRITORIO');

export interface DatosLoteDto {
    id: string;
    chacraId: string;
    nombre: string;
    activo: boolean;
}

export interface ProveedorTerritorioPuerto {
    obtenerLote(empresaId: string, loteId: string): Promise<DatosLoteDto | null>;
    validarLoteActivo(empresaId: string, loteId: string): Promise<boolean>;
    validarChacraAsignada(empresaId: string, chacraId: string, cuentaId: string, rol: string): Promise<boolean>;
}
