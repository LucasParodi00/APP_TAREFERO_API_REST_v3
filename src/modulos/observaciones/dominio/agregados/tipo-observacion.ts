import { EstadoTipoObservacion, ClasificacionTipoObservacion } from '../enumeraciones';
import { ErrorTipoObservacionInvalido, ErrorTransicionTipoObservacionInvalida } from '../errores/errores-observaciones';

export interface ParametrosCrearTipoObservacion {
    id: string;
    empresaId: string;
    nombre: string;
    descripcion?: string | null;
    clasificacion?: ClasificacionTipoObservacion;
    creadoEn?: Date;
}

export interface PropiedadesTipoObservacion {
    id: string;
    empresaId: string;
    nombre: string;
    descripcion: string | null;
    clasificacion: ClasificacionTipoObservacion;
    estado: EstadoTipoObservacion;
    creadoEn: Date;
    actualizadoEn: Date;
}

export class TipoObservacion {
    private readonly _id: string;
    private readonly _empresaId: string;
    private _nombre: string;
    private _descripcion: string | null;
    private readonly _clasificacion: ClasificacionTipoObservacion;
    private _estado: EstadoTipoObservacion;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;

    private constructor(props: PropiedadesTipoObservacion) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._nombre = props.nombre;
        this._descripcion = props.descripcion;
        this._clasificacion = props.clasificacion;
        this._estado = props.estado;
        this._creadoEn = props.creadoEn;
        this._actualizadoEn = props.actualizadoEn;
    }

    public static crear(params: ParametrosCrearTipoObservacion): TipoObservacion {
        TipoObservacion.validarId(params.id);
        TipoObservacion.validarEmpresaId(params.empresaId);
        const nombreLimpio = TipoObservacion.validarYNormalizarNombre(params.nombre);
        const descripcionLimpia = TipoObservacion.validarYNormalizarDescripcion(params.descripcion);

        const fechaCreacion = params.creadoEn ?? new Date();

        return new TipoObservacion({
            id: params.id,
            empresaId: params.empresaId,
            nombre: nombreLimpio,
            descripcion: descripcionLimpia,
            clasificacion: params.clasificacion ?? ClasificacionTipoObservacion.GENERAL,
            estado: EstadoTipoObservacion.ACTIVO,
            creadoEn: fechaCreacion,
            actualizadoEn: fechaCreacion,
        });
    }

    public static reconstituir(props: PropiedadesTipoObservacion): TipoObservacion {
        return new TipoObservacion(props);
    }

    get id(): string {
        return this._id;
    }

    get empresaId(): string {
        return this._empresaId;
    }

    get nombre(): string {
        return this._nombre;
    }

    get descripcion(): string | null {
        return this._descripcion;
    }

    get clasificacion(): ClasificacionTipoObservacion {
        return this._clasificacion;
    }

    get estado(): EstadoTipoObservacion {
        return this._estado;
    }

    get creadoEn(): Date {
        return this._creadoEn;
    }

    get actualizadoEn(): Date {
        return this._actualizadoEn;
    }

    public estaActivo(): boolean {
        return this._estado === EstadoTipoObservacion.ACTIVO;
    }

    public perteneceAEmpresa(empresaId: string): boolean {
        return this._empresaId === empresaId;
    }

    public modificar(nombre: string, descripcion?: string | null, actualizadoEn = new Date()): void {
        this._nombre = TipoObservacion.validarYNormalizarNombre(nombre);
        this._descripcion = TipoObservacion.validarYNormalizarDescripcion(descripcion);
        this._actualizadoEn = actualizadoEn;
    }

    public inactivar(actualizadoEn = new Date()): void {
        if (this._estado === EstadoTipoObservacion.INACTIVO) {
            throw new ErrorTransicionTipoObservacionInvalida('El tipo de observación ya se encuentra inactivo.');
        }
        this._estado = EstadoTipoObservacion.INACTIVO;
        this._actualizadoEn = actualizadoEn;
    }

    public reactivar(actualizadoEn = new Date()): void {
        if (this._estado === EstadoTipoObservacion.ACTIVO) {
            throw new ErrorTransicionTipoObservacionInvalida('El tipo de observación ya se encuentra activo.');
        }
        this._estado = EstadoTipoObservacion.ACTIVO;
        this._actualizadoEn = actualizadoEn;
    }

    private static validarId(id: string): void {
        if (!id || typeof id !== 'string' || id.trim().length === 0) {
            throw new ErrorTipoObservacionInvalido('El identificador de tipo de observación es obligatorio.');
        }
    }

    private static validarEmpresaId(empresaId: string): void {
        if (!empresaId || typeof empresaId !== 'string' || empresaId.trim().length === 0) {
            throw new ErrorTipoObservacionInvalido('El identificador de empresa es obligatorio.');
        }
    }

    private static validarYNormalizarNombre(nombre: string): string {
        if (!nombre || typeof nombre !== 'string') {
            throw new ErrorTipoObservacionInvalido('El nombre del tipo de observación es obligatorio.');
        }
        const limpio = nombre.trim();
        if (limpio.length === 0) {
            throw new ErrorTipoObservacionInvalido('El nombre del tipo de observación no puede estar vacío.');
        }
        if (limpio.length > 100) {
            throw new ErrorTipoObservacionInvalido('El nombre del tipo de observación no puede exceder 100 caracteres.');
        }
        return limpio;
    }

    private static validarYNormalizarDescripcion(descripcion?: string | null): string | null {
        if (descripcion === undefined || descripcion === null) {
            return null;
        }
        if (typeof descripcion !== 'string') {
            throw new ErrorTipoObservacionInvalido('La descripción debe ser un texto válido.');
        }
        const limpio = descripcion.trim();
        if (limpio.length === 0) {
            return null;
        }
        if (limpio.length > 500) {
            throw new ErrorTipoObservacionInvalido('La descripción no puede exceder 500 caracteres.');
        }
        return limpio;
    }
}
