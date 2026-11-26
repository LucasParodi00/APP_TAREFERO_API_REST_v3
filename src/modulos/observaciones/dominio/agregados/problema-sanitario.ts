import { EstadoTipoObservacion } from '../enumeraciones';
import { ErrorProblemaSanitarioInvalido, ErrorCatalogoInactivo } from '../errores/errores-observaciones';

export interface CrearProblemaSanitarioProps {
    id: string;
    empresaId: string;
    nombre: string;
    descripcion?: string | null;
    cultivoIds: string[];
    creadoEn?: Date;
}

export interface ReconstituirProblemaSanitarioProps {
    id: string;
    empresaId: string;
    nombre: string;
    descripcion: string | null;
    cultivoIds: string[];
    estado: EstadoTipoObservacion;
    creadoEn: Date;
    actualizadoEn: Date;
}

export class ProblemaSanitario {
    private readonly _id: string;
    private readonly _empresaId: string;
    private _nombre: string;
    private _descripcion: string | null;
    private _cultivoIds: string[];
    private _estado: EstadoTipoObservacion;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;

    private constructor(props: ReconstituirProblemaSanitarioProps) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._nombre = props.nombre;
        this._descripcion = props.descripcion;
        this._cultivoIds = [...props.cultivoIds];
        this._estado = props.estado;
        this._creadoEn = props.creadoEn;
        this._actualizadoEn = props.actualizadoEn;
    }

    public static crear(props: CrearProblemaSanitarioProps): ProblemaSanitario {
        if (!props.nombre || props.nombre.trim().length === 0) {
            throw new ErrorProblemaSanitarioInvalido('El nombre del problema sanitario es obligatorio.');
        }

        if (!props.cultivoIds || props.cultivoIds.length === 0) {
            throw new ErrorProblemaSanitarioInvalido('Debe asociar al menos un cultivo aplicable al problema sanitario.');
        }

        const ahora = props.creadoEn ?? new Date();

        return new ProblemaSanitario({
            id: props.id,
            empresaId: props.empresaId,
            nombre: props.nombre.trim(),
            descripcion: props.descripcion?.trim() || null,
            cultivoIds: [...new Set(props.cultivoIds.map((c) => c.trim()))],
            estado: EstadoTipoObservacion.ACTIVO,
            creadoEn: ahora,
            actualizadoEn: ahora,
        });
    }

    public static reconstituir(props: ReconstituirProblemaSanitarioProps): ProblemaSanitario {
        return new ProblemaSanitario(props);
    }

    public get id(): string {
        return this._id;
    }

    public get empresaId(): string {
        return this._empresaId;
    }

    public get nombre(): string {
        return this._nombre;
    }

    public get descripcion(): string | null {
        return this._descripcion;
    }

    public get cultivoIds(): readonly string[] {
        return [...this._cultivoIds];
    }

    public get estado(): EstadoTipoObservacion {
        return this._estado;
    }

    public get creadoEn(): Date {
        return this._creadoEn;
    }

    public get actualizadoEn(): Date {
        return this._actualizadoEn;
    }

    public esActivo(): boolean {
        return this._estado === EstadoTipoObservacion.ACTIVO;
    }

    public aplicaACultivo(cultivoId: string): boolean {
        return this._cultivoIds.includes(cultivoId.trim());
    }

    public modificar(nombre: string, descripcion: string | null, cultivoIds: string[], momento: Date): void {
        if (!nombre || nombre.trim().length === 0) {
            throw new ErrorProblemaSanitarioInvalido('El nombre del problema sanitario es obligatorio.');
        }

        if (!cultivoIds || cultivoIds.length === 0) {
            throw new ErrorProblemaSanitarioInvalido('Debe asociar al menos un cultivo aplicable al problema sanitario.');
        }

        this._nombre = nombre.trim();
        this._descripcion = descripcion?.trim() || null;
        this._cultivoIds = [...new Set(cultivoIds.map((c) => c.trim()))];
        this._actualizadoEn = momento;
    }

    public inactivar(momento: Date): void {
        if (this._estado === EstadoTipoObservacion.INACTIVO) {
            return;
        }
        this._estado = EstadoTipoObservacion.INACTIVO;
        this._actualizadoEn = momento;
    }

    public validarAptoParaUso(cultivoId?: string): void {
        if (!this.esActivo()) {
            throw new ErrorCatalogoInactivo('El problema sanitario está inactivo y no puede utilizarse.');
        }
        if (cultivoId && !this.aplicaACultivo(cultivoId)) {
            throw new ErrorProblemaSanitarioInvalido(`El problema sanitario "${this._nombre}" no aplica al cultivo indicado.`);
        }
    }
}
