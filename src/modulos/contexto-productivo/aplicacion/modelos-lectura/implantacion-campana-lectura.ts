export interface ImplantacionDetalleLectura {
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

export interface AlcanceLectura {
    id: string;
    campanaId: string;
    loteId: string;
    implantacionId: string | null;
    origen: string;
    creadoEn: Date;
}

export interface CicloLectura {
    id: string;
    campanaId: string;
    implantacionId: string;
    loteId: string;
    estado: string;
    fechaInicio: string;
    fechaFin: string | null;
    motivoFinalizacion: string | null;
    creadoEn: Date;
    actualizadoEn: Date;
}

export interface CampanaDetalleLectura {
    id: string;
    empresaId: string;
    nombre: string;
    fechaInicio: string;
    fechaFinTentativa: string;
    fechaFinReal: string | null;
    estado: string;
    version: number;
    alcances?: AlcanceLectura[];
    ciclos?: CicloLectura[];
    creadoEn: Date;
    actualizadoEn: Date;
}

export type {
    ImplantacionLectura,
    CampanaLectura,
    CicloProductivoLectura,
    AlcanceCampanaLectura,
} from '../puertos';
