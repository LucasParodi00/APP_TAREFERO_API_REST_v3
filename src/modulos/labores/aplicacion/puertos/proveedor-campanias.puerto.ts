export const TOKEN_PROVEEDOR_CAMPANIAS = Symbol('TOKEN_PROVEEDOR_CAMPANIAS');

export interface CampaniaActivaDto {
    id: string;
    nombre: string;
    fechaInicio: Date;
    fechaFin?: Date | null;
    lotesIds?: string[];
    implantacionesIds?: string[];
}

export interface ProveedorCampaniasPuerto {
    obtenerCampaniasActivas(empresaId: string, fecha?: Date): Promise<CampaniaActivaDto[]>;
    obtenerCampaniaPorId(empresaId: string, campaniaId: string): Promise<CampaniaActivaDto | null>;
}
