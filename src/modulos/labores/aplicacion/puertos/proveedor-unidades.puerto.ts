export const TOKEN_PROVEEDOR_UNIDADES = Symbol('TOKEN_PROVEEDOR_UNIDADES');

export interface InfoUnidadCanonica {
    id: string;
    codigo: string;
    simbolo: string;
    magnitud: string;
    activa: boolean;
}

export interface ProveedorUnidadesPuerto {
    obtenerPorId(id: string): Promise<InfoUnidadCanonica | null>;
}
