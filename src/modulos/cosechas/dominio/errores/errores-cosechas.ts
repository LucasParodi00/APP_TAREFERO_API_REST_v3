import { CategoriaError, ErrorDominioBase } from '../../../../comun/dominio';

export abstract class ErrorDominioCosechas extends ErrorDominioBase {}

export class ErrorTenantInvalidoException extends ErrorDominioCosechas {
    readonly codigo = 'COS_TENANT_INVALIDO';
    constructor(mensaje = 'La referencia de origen o Empleado no pertenece a la misma Empresa.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorAtribucionIndividualInvalidaException extends ErrorDominioCosechas {
    readonly codigo = 'COS_ATRIBUCION_INDIVIDUAL_INVALIDA';
    constructor(mensaje = 'El hecho productivo debe estar atribuido a un único Empleado y poseer una cantidad positiva.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorUnidadHechoInvalidaException extends ErrorDominioCosechas {
    readonly codigo = 'COS_UNIDAD_HECHO_INVALIDA';
    constructor(mensaje = 'La unidad de medida no es canónica, válida o compatible.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorHechoHistoricoInmutableException extends ErrorDominioCosechas {
    readonly codigo = 'COS_HECHO_HISTORICO_INMUTABLE';
    constructor(mensaje = 'No se puede modificar directamente una versión histórica ni operar sin motivo válido.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorHechoNoConfirmadoException extends ErrorDominioCosechas {
    readonly codigo = 'COS_HECHO_NO_CONFIRMADO';
    constructor(mensaje = 'El hecho productivo no está confirmado o se encuentra anulado.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorHechoNoEncontradoException extends ErrorDominioCosechas {
    readonly codigo = 'COS_HECHO_NO_ENCONTRADO';
    constructor(id: string) {
        super(`El hecho productivo con ID "${id}" no existe en la Empresa.`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorEstadoHechoInvalidoException extends ErrorDominioCosechas {
    readonly codigo = 'COS_ESTADO_HECHO_INVALIDO';
    constructor(mensaje = 'El estado del hecho productivo no permite la transición solicitada.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorContextoAgronomicoInvalidoException extends ErrorDominioCosechas {
    readonly codigo = 'COS_CONTEXTO_AGRONOMICO_INVALIDO';
    constructor(mensaje = 'El contexto agronómico o territorial de la cosecha es inválido o no pertenece a la Empresa.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorPesajeInvalidoException extends ErrorDominioCosechas {
    readonly codigo = 'COS_PESAJE_INVALIDO';
    constructor(
        mensaje = 'El pesaje es inválido; el peso bruto debe ser mayor o igual a la tara y la tara mayor o igual a cero.',
    ) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCosechaNoEncontradaException extends ErrorDominioCosechas {
    readonly codigo = 'COS_COSECHA_NO_ENCONTRADA';
    constructor(id: string) {
        super(`La cosecha con ID "${id}" no existe en la Empresa.`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorEstadoCosechaInvalidoException extends ErrorDominioCosechas {
    readonly codigo = 'COS_ESTADO_COSECHA_INVALIDO';
    constructor(mensaje = 'El estado de la cosecha no permite la operación solicitada.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorLineaCosechaInvalidaException extends ErrorDominioCosechas {
    readonly codigo = 'COS_LINEA_COSECHA_INVALIDA';
    constructor(mensaje = 'La línea de cosecha debe tener cantidad positiva y unidad de medida válida.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorSobreasignacionCosechaException extends ErrorDominioCosechas {
    readonly codigo = 'COS_SOBREASIGNACION_COSECHA';
    constructor(
        mensaje = 'La suma de las cantidades enviadas a almacén y despachadas excede la cantidad disponible de la línea de cosecha.',
    ) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorDespachoInvalidoException extends ErrorDominioCosechas {
    readonly codigo = 'COS_DESPACHO_INVALIDO';
    constructor(
        mensaje = 'El despacho es inválido; debe identificar destino, remito de traslado y al menos una línea de cosecha.',
    ) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorConciliacionDestinoInvalidaException extends ErrorDominioCosechas {
    readonly codigo = 'COS_CONCILIACION_DESTINO_INVALIDA';
    constructor(
        mensaje = 'La conciliación de destino es inválida; debe especificar cantidad aceptada válida y motivo ante diferencias o mermas.',
    ) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorEntregaNoEncontradaException extends ErrorDominioCosechas {
    readonly codigo = 'COS_ENTREGA_NO_ENCONTRADA';
    constructor(id: string) {
        super(`La entrega con ID "${id}" no existe en la Empresa.`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorEstadoEntregaInvalidoException extends ErrorDominioCosechas {
    readonly codigo = 'COS_ESTADO_ENTREGA_INVALIDO';
    constructor(mensaje = 'El estado de la entrega no permite la operación solicitada.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}
