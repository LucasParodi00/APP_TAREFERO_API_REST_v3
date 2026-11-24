import { CategoriaError, ErrorDominioBase } from '../../../../comun/dominio';

export abstract class ErrorDominioContextoProductivo extends ErrorDominioBase {}

// CUL-BR-001
export class ErrorCultivoDuplicado extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_CULTIVO_DUPLICADO';
    constructor(mensaje = 'Ya existe un cultivo con el mismo código o nombre normalizado en el catálogo global.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

// CUL-BR-002
export class ErrorVariedadInvalida extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_VARIEDAD_INVALIDA';
    constructor(mensaje = 'La variedad es inválida, duplicada dentro del cultivo o no pertenece al cultivo indicado.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

// CUL-BR-003, CUL-BR-024
export class ErrorCultivoNoHabilitado extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_CULTIVO_NO_HABILITADO';
    constructor(mensaje = 'El cultivo no existe, no está globalmente activo o no está habilitado para la empresa.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

// CUL-BR-004
export class ErrorPerfilIncompatible extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_PERFIL_INCOMPATIBLE';
    constructor(mensaje = 'La configuración del perfil es incompatible con la versión padre o viola las reglas de precedencia.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

// CUL-BR-005
export class ErrorCampoPerfilInvalido extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_CAMPO_PERFIL_INVALIDO';
    constructor(mensaje = 'La definición del campo de perfil es inválida, contiene código no permitido o incumple su tipo.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

// CUL-BR-006
export class ErrorVersionPerfilInmutable extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_VERSION_PERFIL_INMUTABLE';
    constructor(mensaje = 'Una versión de perfil publicada es inmutable y no puede modificarse.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

// CUL-BR-022
export class ErrorRegistroHistoricoEnUso extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_REGISTRO_HISTORICO_EN_USO';
    constructor(mensaje = 'El registro posee referencias históricas en uso y no puede ser eliminado.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

// CUL-BR-023
export class ErrorVariedadNoHabilitada extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_VARIEDAD_NO_HABILITADA';
    constructor(mensaje = 'La variedad no está activa o no está habilitada para la empresa, o su cultivo no está habilitado.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

// CUL-BR-024
export class ErrorHabilitacionHistoricaInalterable extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_HABILITACION_HISTORICA_INALTERABLE';
    constructor(
        mensaje = 'No se puede alterar un ciclo productivo activo ni retirar referencias históricas por una inhabilitación.',
    ) {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

// CUL-BR-025
export class ErrorUnidadInvalida extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_UNIDAD_INVALIDA';
    constructor(mensaje = 'La unidad referenciada no existe, no está activa o es de magnitud incompatible.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

// CUL-BR-027
export class ErrorEstadoFenologicoInvalido extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_ESTADO_FENOLOGICO_INVALIDO';
    constructor(mensaje = 'El estado fenológico es inexistente o no pertenece a la empresa y cultivo indicados.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

// CUL-BR-028
export class ErrorCodigoEstadoFenologicoInalterable extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_CODIGO_ESTADO_FENOLOGICO_INALTERABLE';
    constructor(mensaje = 'El código del estado fenológico es inalterable después de su creación.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

// CUL-BR-029
export class ErrorOrdenFenologicoInvalido extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_ORDEN_FENOLOGICO_INVALIDO';
    constructor(mensaje = 'El orden del estado fenológico debe ser un entero positivo y único por empresa y cultivo.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

// CUL-BR-030
export class ErrorEstadoFenologicoInactivo extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_ESTADO_FENOLOGICO_INACTIVO';
    constructor(mensaje = 'No se puede seleccionar un estado fenológico inactivo para un registro nuevo.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

// CUL-BR-031
export class ErrorBorradoEstadoFenologicoNoPermitido extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_BORRADO_ESTADO_FENOLOGICO_NO_PERMITIDO';
    constructor(mensaje = 'Ningún estado fenológico se elimina; toda baja debe ser una inactivación.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

// Errores adicionales de consulta y frontera
export class ErrorCultivoNoEncontrado extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_CULTIVO_NO_ENCONTRADO';
    constructor(mensaje = 'El cultivo no existe dentro del alcance autorizado.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorVariedadNoEncontrada extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_VARIEDAD_NO_ENCONTRADA';
    constructor(mensaje = 'La variedad no existe dentro del alcance autorizado.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorPerfilNoEncontrado extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_PERFIL_NO_ENCONTRADO';
    constructor(mensaje = 'El perfil de cultivo no existe dentro del alcance autorizado.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorEstadoFenologicoNoEncontrado extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_ESTADO_FENOLOGICO_NO_ENCONTRADO';
    constructor(mensaje = 'El estado fenológico no existe dentro del alcance autorizado.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorAccesoDenegado extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_ACCESO_DENEGADO';
    constructor(mensaje = 'El actor no posee los permisos requeridos para realizar esta operación.') {
        super(mensaje, CategoriaError.ACCESO_DENEGADO);
    }
}

export class ErrorRecursoNoEncontrado extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_RECURSO_NO_ENCONTRADO';
    constructor(mensaje = 'El recurso solicitado no fue encontrado en el alcance de la empresa.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorVersionConflicto extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_VERSION_CONFLICTO';
    constructor(mensaje = 'Conflicto de versión optimista en la mutación solicitada.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorDependenciaNoDisponible extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_DEPENDENCIA_NO_DISPONIBLE';
    constructor(mensaje = 'Un servicio o módulo dependiente no está disponible para verificar la operación.') {
        super(mensaje, CategoriaError.NO_DISPONIBLE);
    }
}

export class ErrorSuperficieInvalida extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_SUPERFICIE_INVALIDA';
    constructor(mensaje = 'La superficie en hectáreas debe ser un valor numérico positivo mayor a 0.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorSuperficieExcedida extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_SUPERFICIE_EXCEDIDA';
    constructor(mensaje = 'La superficie de la implantación supera la superficie disponible o total del lote.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorSectorDuplicado extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_SECTOR_DUPLICADO';
    constructor(mensaje = 'Ya existe una implantación activa en el sector especificado para este lote.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorImplantacionInvalida extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_IMPLANTACION_INVALIDA';
    constructor(mensaje = 'Los datos o el estado de la implantación no cumplen las reglas de negocio.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorImplantacionNoEncontrada extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_IMPLANTACION_NO_ENCONTRADA';
    constructor(mensaje = 'La implantación especificada no fue encontrada.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorCampanaInvalida extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_CAMPANA_INVALIDA';
    constructor(mensaje = 'La operación sobre la campaña no cumple las reglas de negocio o transiciones válidas.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCampanaNoEncontrada extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_CAMPANA_NO_ENCONTRADA';
    constructor(mensaje = 'La campaña especificada no fue encontrada.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorCampanaConCiclosActivos extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_CAMPANIA_CON_CICLOS_ACTIVOS';
    constructor(mensaje = 'No se puede cerrar la campaña mientras posea ciclos productivos activos.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorCicloProductivoInvalido extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_CICLO_INVALIDO';
    constructor(mensaje = 'La operación sobre el ciclo productivo no cumple las reglas de negocio.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCicloNoEncontrado extends ErrorDominioContextoProductivo {
    readonly codigo = 'CUL_CICLO_NO_ENCONTRADO';
    constructor(mensaje = 'El ciclo productivo especificado no fue encontrado.') {
        super(mensaje, CategoriaError.NO_ENCONTRADO);
    }
}
