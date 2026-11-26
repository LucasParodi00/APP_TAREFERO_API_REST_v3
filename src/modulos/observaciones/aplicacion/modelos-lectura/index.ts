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
    detalleSanitario?: DetalleSanitarioLectura | null;
    seguimientos?: SeguimientoSanitarioLectura[];
    motivoResolucion?: string | null;
}

export interface PeriodoFenologicoLectura {
    id: string;
    implantacionId: string;
    estadoFenologicoId: string;
    estadoFenologicoNombre?: string;
    fechaInicio: string;
    fechaFin: string | null;
    nota: string | null;
    evaluacion: string | null;
    version: number;
    esVigente: boolean;
    creadoEn: Date;
}

export interface EvolucionFenologicaLectura {
    implantacionId: string;
    periodoVigente: PeriodoFenologicoLectura | null;
    periodos: PeriodoFenologicoLectura[];
}

export interface ProblemaSanitarioLectura {
    id: string;
    empresaId: string;
    nombre: string;
    descripcion: string | null;
    cultivoIds: string[];
    estado: string;
    creadoEn: Date;
    actualizadoEn: Date;
}

export interface DetalleSanitarioLectura {
    sintomas: string;
    problemaSanitarioId: string | null;
    problemaSanitarioNombre: string | null;
    severidad: string | null;
    nivelCerteza: string;
    cantidadPlantasAfectadas: number | null;
    porcentajeAfectado: number | null;
    superficieAfectadaHectareas: number | null;
    confirmadoPorCuentaId: string | null;
    confirmadoEn: Date | null;
}

export interface SeguimientoSanitarioLectura {
    id: string;
    observacionId: string;
    fechaHora: Date;
    evaluacion: string;
    evolucion: string;
    registradoPorCuentaId: string;
    archivoIds: string[];
    creadoEn: Date;
}

export interface OrdenLaborGeneradaLectura {
    ordenId: string;
    numeroOrden: string;
    observacionId: string;
    prioridad: string;
    campaniaId: string;
    estado: string;
}
