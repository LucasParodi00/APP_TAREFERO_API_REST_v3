export enum TipoDocumento {
    DNI = 'DNI',
    PASAPORTE = 'PASAPORTE',
    CEDULA = 'CEDULA',
    OTRO = 'OTRO',
}

export enum GrupoSanguineo {
    A = 'A',
    B = 'B',
    AB = 'AB',
    O = 'O',
}

export enum FactorSanguineo {
    POSITIVO = 'POSITIVO',
    NEGATIVO = 'NEGATIVO',
}

export enum EstadoEmpleado {
    ACTIVO = 'ACTIVO',
    INACTIVO = 'INACTIVO',
}

export enum TipoIndisponibilidad {
    VACACIONES = 'VACACIONES',
    LICENCIA_MEDICA = 'LICENCIA_MEDICA',
    LICENCIA_ESPECIAL = 'LICENCIA_ESPECIAL',
    SUSPENSION = 'SUSPENSION',
    OTRA_JUSTIFICADA = 'OTRA_JUSTIFICADA',
}

export * from './estado-cuadrilla.enum';
export * from './estado-asistencia.enum';
export * from './resultado-asistencia.enum';
export * from './modalidad-remuneracion.enum';
export * from './tipo-componente-devengo.enum';
export * from './estado-devengo.enum';
