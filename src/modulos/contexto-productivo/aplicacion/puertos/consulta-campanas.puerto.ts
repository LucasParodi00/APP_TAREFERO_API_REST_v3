export const CONSULTA_CAMPANAS = Symbol('CONSULTA_CAMPANAS');
export const TOKEN_CONSULTA_CAMPANAS = CONSULTA_CAMPANAS;

export interface FiltrosConsultaCampanas {
    empresaId: string;
    estado?: string;
    anio?: number;
}

export interface AlcanceCampanaLectura {
    id: string;
    campanaId: string;
    loteId: string;
    implantacionId: string | null;
    origen: string;
    creadoEn: Date;
}

export interface CampanaLectura {
    id: string;
    empresaId: string;
    nombre: string;
    fechaInicio: string;
    fechaFinTentativa: string;
    fechaFinReal: string | null;
    estado: string;
    version: number;
    alcances?: AlcanceCampanaLectura[];
    creadoEn: Date;
    actualizadoEn: Date;
}

export interface ConsultaCampanas {
    obtenerPorId(id: string, empresaId: string): Promise<CampanaLectura | null>;
    listar(filtros: FiltrosConsultaCampanas): Promise<CampanaLectura[]>;
}
