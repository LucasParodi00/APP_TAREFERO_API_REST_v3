export const TOKEN_PROVEEDOR_OBSERVACIONES = Symbol('TOKEN_PROVEEDOR_OBSERVACIONES');

export interface DatosObservacionDto {
    id: string;
    empresaId: string;
    urgencia: string;
    chacraId?: string | null;
    loteId?: string | null;
    tipoLaborId?: string | null;
}

export interface ProveedorObservacionesPuerto {
    obtenerObservacion(empresaId: string, observacionId: string): Promise<DatosObservacionDto | null>;
}
