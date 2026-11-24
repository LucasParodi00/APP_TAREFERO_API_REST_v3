export const CONSULTA_CICLOS_PRODUCTIVOS = Symbol('CONSULTA_CICLOS_PRODUCTIVOS');
export const TOKEN_CONSULTA_CICLOS_PRODUCTIVOS = CONSULTA_CICLOS_PRODUCTIVOS;

export interface CicloProductivoLectura {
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

export interface ConsultaCiclosProductivos {
    obtenerPorId(id: string): Promise<CicloProductivoLectura | null>;
    listarPorCampana(campanaId: string): Promise<CicloProductivoLectura[]>;
    obtenerCicloActivoDeImplantacion(implantacionId: string): Promise<CicloProductivoLectura | null>;
}
