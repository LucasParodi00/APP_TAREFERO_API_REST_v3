import { CategoriaError, ErrorDominioBase } from '../../../../comun/dominio';

export abstract class ErrorDominioLote extends ErrorDominioBase {}

export class ErrorChacraLoteInvalida extends ErrorDominioLote {
    readonly codigo = 'TER_CHACRA_LOTE_INVALIDA';
    constructor(mensaje = 'La chacra indicada no pertenece a la empresa o no es válida.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorNombreLoteInvalido extends ErrorDominioLote {
    readonly codigo = 'TER_NOMBRE_LOTE_INVALIDO';
    constructor(mensaje = 'El nombre del lote es obligatorio, no puede ser vacío y debe tener como máximo 150 caracteres.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCodigoLoteInvalido extends ErrorDominioLote {
    readonly codigo = 'TER_CODIGO_LOTE_INVALIDO';
    constructor(mensaje = 'El código del lote es obligatorio, no puede ser vacío y debe tener como máximo 30 caracteres.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCodigoLoteDuplicado extends ErrorDominioLote {
    readonly codigo = 'TER_CODIGO_LOTE_DUPLICADO';
    constructor(codigo: string) {
        super(`Ya existe un lote con el código "${codigo}" en la misma chacra.`, CategoriaError.CONFLICTO);
    }
}

export class ErrorCodigoLoteInmutable extends ErrorDominioLote {
    readonly codigo = 'TER_CODIGO_LOTE_INMUTABLE';
    constructor(mensaje = 'El código del lote es inmutable y no puede modificarse después del registro.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorGeometriaLoteInvalida extends ErrorDominioLote {
    readonly codigo = 'TER_GEOMETRIA_LOTE_INVALIDA';
    constructor(mensaje = 'La geometría del lote debe ser un polígono GeoJSON válido, cerrado y en SRID 4326.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorLotesSuperpuestos extends ErrorDominioLote {
    readonly codigo = 'TER_LOTES_SUPERPUESTOS';
    constructor(mensaje = 'La delimitación se superpone con la geometría de otro lote activo de la empresa.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorSuperficieLoteInvalida extends ErrorDominioLote {
    readonly codigo = 'TER_SUPERFICIE_LOTE_INVALIDA';
    constructor(mensaje = 'La superficie en hectáreas debe ser un número positivo calculado por el sistema.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorVersionGeometricaInvalida extends ErrorDominioLote {
    readonly codigo = 'TER_VERSION_GEOMETRICA_INVALIDA';
    constructor(mensaje = 'La versión geométrica es inválida o no se permite sobrescribir versiones históricas.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorTransicionLoteInvalida extends ErrorDominioLote {
    readonly codigo = 'TER_TRANSICION_LOTE_INVALIDA';
    constructor(mensaje = 'La transición de estado solicitada no es válida para el lote.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorLoteInactivo extends ErrorDominioLote {
    readonly codigo = 'TER_LOTE_INACTIVO';
    constructor(mensaje = 'El lote se encuentra inactivo y no admite operaciones operativas o productivas.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorLoteConProcesosActivos extends ErrorDominioLote {
    readonly codigo = 'TER_LOTE_CON_PROCESOS_ACTIVOS';
    constructor(mensaje = 'No se puede inactivar el lote porque registra implantaciones u operaciones activas pendientes.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorTipoSueloInvalido extends ErrorDominioLote {
    readonly codigo = 'TER_TIPO_SUELO_INVALIDO';
    constructor(mensaje = 'El tipo de suelo especificado no pertenece al catálogo admitido.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorSistemaRiegoInvalido extends ErrorDominioLote {
    readonly codigo = 'TER_SISTEMA_RIEGO_INVALIDO';
    constructor(mensaje = 'El sistema de riego principal especificado no pertenece al catálogo admitido.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorLoteFueraDeAlcance extends ErrorDominioLote {
    readonly codigo = 'TER_LOTE_FUERA_DE_ALCANCE';
    constructor(mensaje = 'El lote solicitado pertenece a una chacra fuera del alcance autorizado.') {
        super(mensaje, CategoriaError.ACCESO_DENEGADO);
    }
}

export class ErrorLoteNoEncontrado extends ErrorDominioLote {
    readonly codigo = 'TER_LOTE_NO_ENCONTRADO';
    constructor(loteId: string) {
        super(`No se encontró el lote solicitado con ID "${loteId}".`, CategoriaError.NO_ENCONTRADO);
    }
}
