export enum EstadoTipoObservacion {
    ACTIVO = 'ACTIVO',
    INACTIVO = 'INACTIVO',
}

export enum ClasificacionTipoObservacion {
    GENERAL = 'GENERAL',
    SANITARIA = 'SANITARIA',
}

export enum UrgenciaObservacion {
    BAJA = 'BAJA',
    MEDIA = 'MEDIA',
    ALTA = 'ALTA',
    CRITICA = 'CRITICA',
}

export enum EstadoObservacion {
    BORRADOR = 'BORRADOR',
    REGISTRADA = 'REGISTRADA',
    EN_ATENCION = 'EN_ATENCION',
    RESUELTA = 'RESUELTA',
    ANULADA = 'ANULADA',
}

export enum EvaluacionFenologica {
    MUY_MALA = 'MUY_MALA',
    MALA = 'MALA',
    ESPERADA = 'ESPERADA',
    BUENA = 'BUENA',
    MUY_BUENA = 'MUY_BUENA',
}

export enum SeveridadSanitaria {
    LEVE = 'LEVE',
    MODERADA = 'MODERADA',
    GRAVE = 'GRAVE',
    CRITICA = 'CRITICA',
}

export enum NivelCertezaSanitaria {
    SOLO_HALLAZGO = 'SOLO_HALLAZGO',
    CAUSA_SOSPECHADA = 'CAUSA_SOSPECHADA',
    CAUSA_CONFIRMADA = 'CAUSA_CONFIRMADA',
}

export enum EvolucionSanitaria {
    FAVORABLE = 'FAVORABLE',
    ESTABLE = 'ESTABLE',
    DESFAVORABLE = 'DESFAVORABLE',
}
