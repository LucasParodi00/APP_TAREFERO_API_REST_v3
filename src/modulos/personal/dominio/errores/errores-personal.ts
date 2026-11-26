import { CategoriaError, ErrorDominioBase } from '../../../../comun/dominio';

export abstract class ErrorDominioPersonal extends ErrorDominioBase {}

export class ErrorTenantInvalido extends ErrorDominioPersonal {
    readonly codigo = 'PER_TENANT_INVALIDO';
    constructor(mensaje = 'El registro o la referencia no pertenece a la Empresa autorizada.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorDocumentoDuplicado extends ErrorDominioPersonal {
    readonly codigo = 'PER_DOCUMENTO_DUPLICADO';
    constructor(tipo: string, numero: string) {
        super(`Ya existe un Empleado con documento ${tipo} ${numero} en esta Empresa.`, CategoriaError.CONFLICTO);
    }
}

export class ErrorEmpleadoInvalido extends ErrorDominioPersonal {
    readonly codigo = 'PER_EMPLEADO_INVALIDO';
    constructor(mensaje = 'Los datos obligatorios del Empleado no son válidos o están incompletos.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorDatoPersonalInvalido extends ErrorDominioPersonal {
    readonly codigo = 'PER_DATO_PERSONAL_INVALIDO';
    constructor(mensaje = 'Los datos personales u opcionales del Empleado no cumplen con el formato o límites aprobados.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorTransicionEmpleadoInvalida extends ErrorDominioPersonal {
    readonly codigo = 'PER_TRANSICION_EMPLEADO_INVALIDA';
    constructor(mensaje = 'La transición de estado o ciclo laboral del Empleado no es válida.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorRestriccionInvalida extends ErrorDominioPersonal {
    readonly codigo = 'PER_RESTRICCION_INVALIDA';
    constructor(mensaje = 'Los datos de la restricción operativa no son válidos o vulneran la privacidad.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorIndisponibilidadInvalida extends ErrorDominioPersonal {
    readonly codigo = 'PER_INDISPONIBILIDAD_INVALIDA';
    constructor(mensaje = 'Los datos de la indisponibilidad no son válidos o se solapan indebidamente.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorAnulacionNovedadInvalida extends ErrorDominioPersonal {
    readonly codigo = 'PER_ANULACION_NOVEDAD_INVALIDA';
    constructor(mensaje = 'La anulación de la novedad requiere motivo válido, actor y fecha/hora.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorAccesoEmpleadoInvalido extends ErrorDominioPersonal {
    readonly codigo = 'PER_ACCESO_EMPLEADO_INVALIDO';
    constructor(mensaje = 'La ficha laboral no admite la operación de acceso o no se encuentra activa.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorVersionConflicto extends ErrorDominioPersonal {
    readonly codigo = 'PER_VERSION_CONFLICTO';
    constructor(mensaje = 'La versión del recurso no coincide con la actual (conflicto de concurrencia optimista).') {
        super(mensaje, CategoriaError.PRECONDICION_FALLIDA);
    }
}

export class ErrorEmpleadoNoEncontrado extends ErrorDominioPersonal {
    readonly codigo = 'PER_EMPLEADO_NO_ENCONTRADO';
    constructor(empleadoId: string) {
        super(`No se encontró el Empleado con ID "${empleadoId}" en la Empresa autorizada.`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorNovedadNoEncontrada extends ErrorDominioPersonal {
    readonly codigo = 'PER_NOVEDAD_NO_ENCONTRADA';
    constructor(novedadId: string) {
        super(`No se encontró la novedad con ID "${novedadId}" en la Empresa autorizada.`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorAccesoDenegado extends ErrorDominioPersonal {
    readonly codigo = 'PER_ACCESO_DENEGADO';
    constructor(mensaje = 'No posee permisos para realizar esta operación en el módulo de Personal.') {
        super(mensaje, CategoriaError.ACCESO_DENEGADO);
    }
}

export class ErrorLimiteEmpleadosAlcanzado extends ErrorDominioPersonal {
    readonly codigo = 'PER_LIMITE_EMPLEADOS_ALCANZADO';
    constructor(mensaje = 'Se alcanzó el cupo máximo de Empleados activos permitido por la suscripción.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorSuspensionAccesoFallida extends ErrorDominioPersonal {
    readonly codigo = 'PER_SUSPENSION_ACCESO_FALLIDA';
    constructor(mensaje = 'No se pudo suspender la cuenta y revocar las sesiones en el módulo de acceso.') {
        super(mensaje, CategoriaError.PRECONDICION_FALLIDA);
    }
}

export class ErrorCodigoCuadrillaInvalido extends ErrorDominioPersonal {
    readonly codigo = 'PER_CODIGO_CUADRILLA_INVALIDO';
    constructor(codigo: string) {
        super(`El código de Cuadrilla "${codigo}" no es válido. Debe tener formato A01 a Z99.`, CategoriaError.VALIDACION);
    }
}

export class ErrorCodigosCuadrillaAgotados extends ErrorDominioPersonal {
    readonly codigo = 'PER_CODIGOS_CUADRILLA_AGOTADOS';
    constructor(mensaje = 'Se han agotado los códigos disponibles (A01 a Z99) para la Empresa.') {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorTransicionCuadrillaInvalida extends ErrorDominioPersonal {
    readonly codigo = 'PER_TRANSICION_CUADRILLA_INVALIDA';
    constructor(mensaje: string) {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorCapatazNoResponsable extends ErrorDominioPersonal {
    readonly codigo = 'PER_CAPATAZ_NO_RESPONSABLE';
    constructor(mensaje = 'El Capataz no es el responsable vigente de la Cuadrilla.') {
        super(mensaje, CategoriaError.ACCESO_DENEGADO);
    }
}

export class ErrorTerritorioCuadrillaNoPermitido extends ErrorDominioPersonal {
    readonly codigo = 'PER_TERRITORIO_CUADRILLA_NO_PERMITIDO';
    constructor(mensaje = 'Una Cuadrilla no puede tener territorio propio permanente.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorMembresiaCuadrillaInvalida extends ErrorDominioPersonal {
    readonly codigo = 'PER_MEMBRESIA_CUADRILLA_INVALIDA';
    constructor(mensaje: string) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorMembresiaSuperpuesta extends ErrorDominioPersonal {
    readonly codigo = 'PER_MEMBRESIA_SUPERPUESTA';
    constructor(empleadoId: string) {
        super(
            `El Empleado "${empleadoId}" ya tiene una membresía vigente o superpuesta en esta Cuadrilla.`,
            CategoriaError.CONFLICTO,
        );
    }
}

export class ErrorLiderInvalido extends ErrorDominioPersonal {
    readonly codigo = 'PER_LIDER_INVALIDO';
    constructor(mensaje: string) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorCuadrillaNoEncontrada extends ErrorDominioPersonal {
    readonly codigo = 'PER_CUADRILLA_NO_ENCONTRADA';
    constructor(id: string) {
        super(`No se encontró la Cuadrilla con id "${id}".`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorIntervaloAsistenciaInvalido extends ErrorDominioPersonal {
    readonly codigo = 'PER_INTERVALO_ASISTENCIA_INVALIDO';
    constructor(mensaje: string) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorMotivoCorreccionRequerido extends ErrorDominioPersonal {
    readonly codigo = 'PER_MOTIVO_CORRECCION_REQUERIDO';
    constructor(mensaje = 'El motivo de corrección de asistencia es obligatorio y debe tener entre 1 y 1000 caracteres.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorVigenciaTarifaInvalida extends ErrorDominioPersonal {
    readonly codigo = 'PER_VIGENCIA_TARIFA_INVALIDA';
    constructor(mensaje = 'La fecha de fin de vigencia no puede ser anterior a la fecha de inicio.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorAsistenciaInvalida extends ErrorDominioPersonal {
    readonly codigo = 'PER_ASISTENCIA_INVALIDA';
    constructor(mensaje: string) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorAsistenciaYaConfirmada extends ErrorDominioPersonal {
    readonly codigo = 'PER_ASISTENCIA_YA_CONFIRMADA';
    constructor(
        mensaje = 'La asistencia ya ha sido confirmada y no puede modificarse directamente sin registrar una corrección.',
    ) {
        super(mensaje, CategoriaError.CONFLICTO);
    }
}

export class ErrorAsistenciaNoEncontrada extends ErrorDominioPersonal {
    readonly codigo = 'PER_ASISTENCIA_NO_ENCONTRADA';
    constructor(id: string) {
        super(`No se encontró el registro de Asistencia con id "${id}".`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorFechaAsistenciaFutura extends ErrorDominioPersonal {
    readonly codigo = 'PER_FECHA_ASISTENCIA_FUTURA';
    constructor(mensaje = 'No se puede registrar ni confirmar una asistencia con fecha futura a la fecha de operación.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorAsistenciaDuplicada extends ErrorDominioPersonal {
    readonly codigo = 'PER_ASISTENCIA_DUPLICADA';
    constructor(empleadoId: string, fecha: string) {
        super(
            `Ya existe un registro de asistencia para el empleado "${empleadoId}" en la fecha "${fecha}".`,
            CategoriaError.CONFLICTO,
        );
    }
}

export class ErrorIntervalosSuperpuestos extends ErrorDominioPersonal {
    readonly codigo = 'PER_INTERVALOS_SUPERPUESTOS';
    constructor(mensaje = 'Existen intervalos horarios de asistencia superpuestos para el mismo empleado en la jornada.') {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorIntervalosObligatoriosPorHora extends ErrorDominioPersonal {
    readonly codigo = 'PER_INTERVALOS_OBLIGATORIOS_POR_HORA';
    constructor(
        mensaje = 'La modalidad POR_HORA requiere al menos un intervalo cerrado (ingreso y egreso) para confirmar la asistencia.',
    ) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorModalidadRemuneracionInvalida extends ErrorDominioPersonal {
    readonly codigo = 'PER_MODALIDAD_REMUNERACION_INVALIDA';
    constructor(mensaje: string) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorTarifaRemuneracionInvalida extends ErrorDominioPersonal {
    readonly codigo = 'PER_TARIFA_REMUNERACION_INVALIDA';
    constructor(mensaje: string) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorDevengoBrutoInvalido extends ErrorDominioPersonal {
    readonly codigo = 'PER_DEVENGO_BRUTO_INVALIDO';
    constructor(mensaje: string) {
        super(mensaje, CategoriaError.VALIDACION);
    }
}

export class ErrorDevengoNoEncontrado extends ErrorDominioPersonal {
    readonly codigo = 'PER_DEVENGO_NO_ENCONTRADO';
    constructor(id: string) {
        super(`No se encontró el devengo bruto con id "${id}".`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorConfiguracionRemuneracionNoEncontrada extends ErrorDominioPersonal {
    readonly codigo = 'PER_CONFIGURACION_REMUNERACION_NO_ENCONTRADA';
    constructor(empleadoId: string) {
        super(`No se encontró configuración de remuneración para el empleado "${empleadoId}".`, CategoriaError.NO_ENCONTRADO);
    }
}

export class ErrorTarifaRemuneracionNoEncontrada extends ErrorDominioPersonal {
    readonly codigo = 'PER_TARIFA_REMUNERACION_NO_ENCONTRADA';
    constructor(id: string) {
        super(`No se encontró la tarifa de remuneración con id "${id}".`, CategoriaError.NO_ENCONTRADO);
    }
}
