import { CategoriaError, ErrorDominioBase } from '../../../../comun/dominio';

export abstract class ErrorDominioObservacion extends ErrorDominioBase {}

export class ErrorAccesoDenegado extends ErrorDominioObservacion {
    readonly codigo = 'OBS_ACCESO_DENEGADO';
    constructor(mensaje = 'No posee permisos para ejecutar esta acción en el módulo de Observaciones.') {
        super(mensaje, CategoriaError.ACCESO_DENEGADO);
    }
}

export class ErrorTipoObservacionInvalido extends ErrorDominioObservacion {
    readonly codigo = 'OBS_TIPO_OBSERVACION_INVALIDO';
    constructor(mensaje = 'El tipo de observación no es válido o no pertenece a la empresa cliente.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCatalogoInactivo extends ErrorDominioObservacion {
    readonly codigo = 'OBS_CATALOGO_INACTIVO';
    constructor(mensaje = 'El elemento del catálogo se encuentra inactivo y no puede utilizarse para nuevos registros.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorEmpresaInconsistente extends ErrorDominioObservacion {
    readonly codigo = 'OBS_EMPRESA_INCONSISTENTE';
    constructor(mensaje = 'La referencia informada no pertenece a la misma empresa cliente.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorUbicacionInconsistente extends ErrorDominioObservacion {
    readonly codigo = 'OBS_UBICACION_INCONSISTENTE';
    constructor(
        mensaje = 'La ubicación informada es inconsistente o falta una descripción textual cuando no hay coordenadas ni delimitación.',
    ) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorContextoFenologicoInvalido extends ErrorDominioObservacion {
    readonly codigo = 'OBS_CONTEXTO_FENOLOGICO_INVALIDO';
    constructor(mensaje = 'El contexto fenológico informado es inválido o incompatible.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorUrgenciaInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_URGENCIA_INVALIDA';
    constructor(mensaje = 'La urgencia debe ser BAJA, MEDIA, ALTA o CRITICA.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorImplantacionRequerida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_IMPLANTACION_REQUERIDA';
    constructor(mensaje = 'Una observación sanitaria requiere una implantación específica.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorEvidenciaInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_EVIDENCIA_INVALIDA';
    constructor(mensaje = 'El archivo de evidencia es inválido o pertenece a otra empresa.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorProblemaSanitarioInvalido extends ErrorDominioObservacion {
    readonly codigo = 'OBS_PROBLEMA_SANITARIO_INVALIDO';
    constructor(mensaje = 'El problema sanitario no pertenece a la empresa o no aplica al cultivo.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorSeveridadInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_SEVERIDAD_INVALIDA';
    constructor(mensaje = 'La severidad sanitaria debe ser LEVE, MODERADA, GRAVE o CRITICA.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCertezaSanitariaInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_CERTEZA_SANITARIA_INVALIDA';
    constructor(mensaje = 'El nivel de certeza debe ser SOLO_HALLAZGO, CAUSA_SOSPECHADA o CAUSA_CONFIRMADA.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorConfirmacionSanitariaNoAutorizada extends ErrorDominioObservacion {
    readonly codigo = 'OBS_CONFIRMACION_SANITARIA_NO_AUTORIZADA';
    constructor(mensaje = 'El actor no está autorizado a confirmar la causa sanitaria.') {
        super(mensaje, CategoriaError.ACCESO_DENEGADO);
    }
}

export class ErrorSeguimientoSanitarioInvalido extends ErrorDominioObservacion {
    readonly codigo = 'OBS_SEGUIMIENTO_SANITARIO_INVALIDO';
    constructor(mensaje = 'El seguimiento sanitario no puede sobrescribir el hallazgo inicial ni violar la cronología.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorTransicionInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_TRANSICION_INVALIDA';
    constructor(mensaje = 'La transición de estado solicitada no es válida para la observación.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorTransicionTipoObservacionInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_TRANSICION_INVALIDA';
    constructor(mensaje = 'La transición de estado solicitada no es válida para el tipo de observación.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorOrigenLaborInvalido extends ErrorDominioObservacion {
    readonly codigo = 'OBS_ORIGEN_LABOR_INVALIDO';
    constructor(mensaje = 'El origen de labor asociado a la observación no es válido.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorOrdenLaborInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_ORDEN_LABOR_INVALIDA';
    constructor(mensaje = 'No se puede generar la orden de labor solicitada.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCierreNoConfirmado extends ErrorDominioObservacion {
    readonly codigo = 'OBS_CIERRE_NO_CONFIRMADO';
    constructor(mensaje = 'No se puede cerrar la observación sin confirmación explícita.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorEfectoAutomaticoNoPermitido extends ErrorDominioObservacion {
    readonly codigo = 'OBS_EFECTO_AUTOMATICO_NO_PERMITIDO';
    constructor(mensaje = 'No se permiten efectos productivos automáticos al registrar la observación.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorCorreccionInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_CORRECCION_INVALIDA';
    constructor(mensaje = 'La corrección o anulación requiere un motivo y no puede eliminar el historial previo.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorObservacionNoEncontrada extends ErrorDominioObservacion {
    readonly codigo = 'OBS_OBSERVACION_NO_ENCONTRADA';
    constructor(observacionId: string) {
        super(`No se encontró la observación solicitada con ID "${observacionId}".`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorTipoObservacionNoEncontrado extends ErrorDominioObservacion {
    readonly codigo = 'OBS_TIPO_OBSERVACION_NO_ENCONTRADO';
    constructor(tipoId: string) {
        super(`No se encontró el tipo de observación solicitado con ID "${tipoId}".`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorVersionConflicto extends ErrorDominioObservacion {
    readonly codigo = 'OBS_VERSION_CONFLICTO';
    constructor(
        mensaje = 'La versión de la observación no coincide con la versión actual (conflicto de concurrencia optimista).',
    ) {
        super(mensaje, CategoriaError.PRECONDICION_FALLIDA);
    }
}

export class ErrorSolicitudInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_SOLICITUD_INVALIDA';
    constructor(mensaje = 'Los datos de la solicitud no son válidos.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorPuntoGeograficoInvalido extends ErrorDominioObservacion {
    readonly codigo = 'OBS_UBICACION_INCONSISTENTE';
    constructor(mensaje = 'El punto geográfico debe tener una latitud entre -90 y 90 y una longitud entre -180 y 180.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorPeriodoFenologicoSuperpuesto extends ErrorDominioObservacion {
    readonly codigo = 'OBS_PERIODO_FENOLOGICO_SUPERPUESTO';
    constructor(mensaje = 'La implantación ya tiene un período fenológico vigente o se superponen períodos.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorEstadoFenologicoInvalido extends ErrorDominioObservacion {
    readonly codigo = 'OBS_ESTADO_FENOLOGICO_INVALIDO';
    constructor(mensaje = 'El estado fenológico utilizado no es válido, no pertenece a la empresa o no aplica al cultivo.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorTransicionFenologicaNoCronologica extends ErrorDominioObservacion {
    readonly codigo = 'OBS_TRANSICION_FENOLOGICA_NO_CRONOLOGICA';
    constructor(mensaje = 'La fecha de transición fenológica debe ser posterior o igual al inicio del período vigente.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorEvaluacionFenologicaInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_EVALUACION_FENOLOGICA_INVALIDA';
    constructor(mensaje = 'La evaluación fenológica debe ser MUY_MALA, MALA, ESPERADA, BUENA o MUY_BUENA.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCorreccionFenologicaInvalida extends ErrorDominioObservacion {
    readonly codigo = 'OBS_CORRECCION_FENOLOGICA_INVALIDA';
    constructor(
        mensaje = 'La corrección fenológica requiere un motivo válido y no puede producir inconsistencias cronológicas.',
    ) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorPeriodoFenologicoNoEncontrado extends ErrorDominioObservacion {
    readonly codigo = 'OBS_PERIODO_FENOLOGICO_NO_ENCONTRADO';
    constructor(id: string) {
        super(`No se encontró el período fenológico con ID "${id}".`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorProblemaSanitarioNoEncontrado extends ErrorDominioObservacion {
    readonly codigo = 'OBS_PROBLEMA_SANITARIO_NO_ENCONTRADO';
    constructor(id: string) {
        super(`No se encontró el problema sanitario con ID "${id}".`, CategoriaError.NO_ENCONTRADO);
    }
}
