export const VALIDADOR_UNIDAD_CANONICA = Symbol('VALIDADOR_UNIDAD_CANONICA');

export interface InfoUnidadSnapshot {
    id: string;
    codigo: string;
    simbolo: string;
    magnitud: string;
    activa: boolean;
}

export interface ValidadorUnidadCanonicaPuerto {
    obtenerPorId(id: string): Promise<InfoUnidadSnapshot | null>;
    obtenerPorCodigo(codigo: string): Promise<InfoUnidadSnapshot | null>;
}
