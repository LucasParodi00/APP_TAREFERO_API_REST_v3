export interface TipoObservacionLectura {
    id: string;
    empresaId: string;
    nombre: string;
    descripcion: string | null;
    clasificacion: string;
    estado: string;
    creadoEn: Date;
    actualizadoEn: Date;
}

export interface EvidenciaObservacionLectura {
    id: string;
    empresaId: string;
    observacionId: string;
    archivoId: string;
    descripcion: string | null;
    vinculadoPorCuentaId: string;
    vinculadoEn: Date;
}

export interface ObservacionResumenLectura {
    id: string;
    empresaId: string;
    tipoObservacionId: string;
    tipoObservacionNombre: string;
    nota: string;
    urgencia: string;
    estado: string;
    momentoObservado: Date;
    chacraId: string | null;
    loteId: string | null;
    implantacionId: string | null;
    cantidadEvidencias: number;
    creadoEn: Date;
    version: number;
}

export interface RegistroHistorialLectura {
    versionAnterior: number;
    motivoCambio: string;
    modificadoPorCuentaId: string;
    modificadoEn: Date;
    snapshot: Record<string, unknown>;
}

export interface ObservacionDetalleLectura {
    id: string;
    empresaId: string;
    tipoObservacionId: string;
    tipoObservacionNombre: string;
    nota: string;
    urgencia: string;
    estado: string;
    momentoObservado: Date;
    registradoPorCuentaId: string;
    empleadoObservadorId: string | null;
    chacraId: string | null;
    loteId: string | null;
    implantacionId: string | null;
    puntoGeografico: { latitud: number; longitud: number } | null;
    descripcionUbicacion: string | null;
    periodoFenologicoId: string | null;
    version: number;
    creadoEn: Date;
    actualizadoEn: Date;
    evidencias: EvidenciaObservacionLectura[];
    historialVersiones: RegistroHistorialLectura[];
}
