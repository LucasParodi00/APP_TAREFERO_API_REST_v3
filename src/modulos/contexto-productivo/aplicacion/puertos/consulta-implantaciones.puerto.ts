export const CONSULTA_IMPLANTACIONES = Symbol('CONSULTA_IMPLANTACIONES');
export const TOKEN_CONSULTA_IMPLANTACIONES = CONSULTA_IMPLANTACIONES;

export interface FiltrosConsultaImplantaciones {
    empresaId: string;
    loteId?: string;
    cultivoId?: string;
    estado?: string;
}

export interface ImplantacionLectura {
    id: string;
    empresaId: string;
    loteId: string;
    cultivoId: string;
    cultivoNombre?: string;
    variedadId: string | null;
    variedadNombre?: string | null;
    superficieHectareas: number;
    sector: string | null;
    fechaImplantacion: string;
    estado: string;
    fechaFinalizacion: string | null;
    motivoFinalizacion: string | null;
    version: number;
    creadoEn: Date;
    actualizadoEn: Date;
}

export interface ConsultaImplantaciones {
    obtenerPorId(id: string, empresaId: string): Promise<ImplantacionLectura | null>;
    listar(filtros: FiltrosConsultaImplantaciones): Promise<ImplantacionLectura[]>;
    obtenerSuperficieOcupadaEnLote(loteId: string, empresaId: string): Promise<number>;
}
