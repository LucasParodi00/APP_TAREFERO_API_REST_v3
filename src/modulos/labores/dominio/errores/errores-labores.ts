import { CategoriaError, ErrorDominioBase } from '../../../../comun/dominio';

export abstract class ErrorDominioLabor extends ErrorDominioBase {}

export class ErrorAccesoDenegado extends ErrorDominioLabor {
    readonly codigo = 'LAB_ACCESO_DENEGADO';
    constructor(mensaje = 'No posee permisos suficientes para operar en el módulo de Labores.') {
        super(mensaje, CategoriaError.ACCESO_DENEGADO);
    }
}

export class ErrorTenantInvalido extends ErrorDominioLabor {
    readonly codigo = 'LAB_TENANT_INVALIDO';
    constructor(mensaje = 'La referencia informada no pertenece a la misma Empresa.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorTipoLaborInvalido extends ErrorDominioLabor {
    readonly codigo = 'LAB_TIPO_LABOR_INVALIDO';
    constructor(mensaje = 'El Tipo de Labor no es válido, se encuentra duplicado o se intentó una operación no permitida.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCatalogoCampaniaInvalido extends ErrorDominioLabor {
    readonly codigo = 'LAB_CATALOGO_CAMPANIA_INVALIDO';
    constructor(mensaje = 'Los Tipos de Labor pertenecen a la Empresa y no pueden restringirse a una Campaña.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorContextoInvalido extends ErrorDominioLabor {
    readonly codigo = 'LAB_CONTEXTO_INVALIDO';
    constructor(mensaje = 'El contexto territorial o productivo exigido no es válido o está incompleto.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorMagnitudRequerida extends ErrorDominioLabor {
    readonly codigo = 'LAB_MAGNITUD_REQUERIDA';
    constructor(mensaje = 'La magnitud informada es requerida o su unidad no es compatible.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorSuperficieInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_SUPERFICIE_INVALIDA';
    constructor(mensaje = 'La superficie debe ser un valor positivo.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorTipoLaborNoEncontrado extends ErrorDominioLabor {
    readonly codigo = 'LAB_TIPO_LABOR_NO_ENCONTRADO';
    constructor(mensaje = 'El Tipo de Labor solicitado no fue encontrado en la Empresa.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorCampaniaInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_CAMPANIA_INVALIDA';
    constructor(mensaje = 'La Campaña no pertenece a la Empresa o se encuentra CERRADA y no admite nuevos hechos.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorCruceCampaniaInvalido extends ErrorDominioLabor {
    readonly codigo = 'LAB_CRUCE_CAMPANIA_INVALIDO';
    constructor(mensaje = 'La Campaña es inmutable y no puede modificarse en una Orden existente.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorCampaniaNoResuelta extends ErrorDominioLabor {
    readonly codigo = 'LAB_CAMPANIA_NO_RESUELTA';
    constructor(
        mensaje = 'No se encontró ninguna Campaña ACTIVA compatible con el contexto territorial y productivo informado.',
    ) {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorCampaniaAmbigua extends ErrorDominioLabor {
    readonly codigo = 'LAB_CAMPANIA_AMBIGUA';
    constructor(
        mensaje = 'Existen múltiples Campañas ACTIVAS compatibles; precise el ciclo/implantación o desambigüe explícitamente.',
    ) {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorAlcanceTerritorialDenegado extends ErrorDominioLabor {
    readonly codigo = 'LAB_ALCANCE_TERRITORIAL_DENEGADO';
    constructor(mensaje = 'El Capataz no cuenta con asignación vigente para operar sobre la Chacra informada.') {
        super(mensaje, CategoriaError.ACCESO_DENEGADO);
    }
}

export class ErrorLoteInactivo extends ErrorDominioLabor {
    readonly codigo = 'LAB_LOTE_INACTIVO';
    constructor(mensaje = 'El Lote especificado se encuentra INACTIVO y no admite nueva planificación.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorTransicionOrdenInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_TRANSICION_ORDEN_INVALIDA';
    constructor(mensaje = 'La transición de estado solicitada no es permitida para la Orden de Labor.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorCancelacionInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_CANCELACION_INVALIDA';
    constructor(mensaje = 'La cancelación de la Orden exige un motivo válido y no vacío (hasta 500 caracteres).') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorOrdenNoEncontrada extends ErrorDominioLabor {
    readonly codigo = 'LAB_ORDEN_NO_ENCONTRADA';
    constructor(mensaje = 'La Orden de Labor solicitada no fue encontrada en la Empresa.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorAsignacionInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_ASIGNACION_INVALIDA';
    constructor(mensaje = 'La asignación informada no es válida o no pertenece a la Empresa.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorObservacionInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_OBSERVACION_INVALIDA';
    constructor(mensaje = 'La Observación de procedencia informada no existe, no pertenece a la Empresa o es inválida.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorIntervaloInvalido extends ErrorDominioLabor {
    readonly codigo = 'LAB_INTERVALO_INVALIDO';
    constructor(mensaje = 'El intervalo de tiempo es inválido: la fecha de fin no puede ser anterior a la de inicio.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorIntervaloSuperpuesto extends ErrorDominioLabor {
    readonly codigo = 'LAB_INTERVALO_SUPERPUESTO';
    constructor(mensaje = 'El intervalo de tiempo informado se superpone con otro intervalo del mismo participante.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorPorcentajeInvalido extends ErrorDominioLabor {
    readonly codigo = 'LAB_PORCENTAJE_INVALIDO';
    constructor(mensaje = 'El porcentaje operativo debe ser un valor numérico entre 0 y 100.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCantidadIndividualInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_APORTE_INDIVIDUAL_INVALIDO';
    constructor(mensaje = 'La cantidad individual declarada debe ser un número mayor o igual a cero.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorTransicionEjecucionInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_TRANSICION_EJECUCION_INVALIDA';
    constructor(mensaje = 'La transición de estado operativo solicitada no es válida para la ejecución actual.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorEjecucionNoEncontrada extends ErrorDominioLabor {
    readonly codigo = 'LAB_EJECUCION_NO_ENCONTRADA';
    constructor(mensaje = 'La ejecución de labor solicitada no existe o no pertenece a la Empresa.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorConsumoInvalido extends ErrorDominioLabor {
    readonly codigo = 'LAB_CONSUMO_INVALIDO';
    constructor(mensaje = 'El consumo de insumo declarado no es válido: exige artículo, almacén, unidad y cantidad positiva.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorRemuneracionFueraDeModulo extends ErrorDominioLabor {
    readonly codigo = 'LAB_REMUNERACION_FUERA_DE_MODULO';
    constructor(
        mensaje = 'No se admiten datos ni tarifas monetarias en Labores; la remuneración se gestiona en Personal (LAB-BR-017).',
    ) {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorConfirmacionInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_CONFIRMACION_INVALIDA';
    constructor(mensaje = 'La confirmación de la ejecución no es válida para el estado actual o contiene datos inconsistentes.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorHechoConfirmadoInmutable extends ErrorDominioLabor {
    readonly codigo = 'LAB_HECHO_CONFIRMADO_INMUTABLE';
    constructor(
        mensaje = 'Una versión confirmada es inmutable; cualquier corrección debe realizarse mediante una nueva versión (LAB-BR-025).',
    ) {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorCorreccionInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_CORRECCION_INVALIDA';
    constructor(
        mensaje = 'La corrección de la ejecución exige un motivo justificado (1 a 500 caracteres) y una versión confirmada.',
    ) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorAnulacionInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_ANULACION_INVALIDA';
    constructor(
        mensaje = 'La anulación de la ejecución exige un motivo justificado (1 a 500 caracteres) y encontrarse confirmada (LAB-BR-026).',
    ) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorVersionNoEncontrada extends ErrorDominioLabor {
    readonly codigo = 'LAB_VERSION_NO_ENCONTRADA';
    constructor(mensaje = 'La versión solicitada de la ejecución no existe.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorVersionInvalida extends ErrorDominioLabor {
    readonly codigo = 'LAB_VERSION_INVALIDA';
    constructor(mensaje = 'La operación solicitada sobre la versión de ejecución no es permitida en su estado actual.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}
