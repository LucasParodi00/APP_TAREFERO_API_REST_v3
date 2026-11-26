import { EvolucionSanitaria } from '../enumeraciones';
import { ErrorSeguimientoSanitarioInvalido } from '../errores/errores-observaciones';

export interface CrearSeguimientoSanitarioProps {
    id: string;
    observacionId: string;
    fechaHora?: Date;
    evaluacion: string;
    evolucion: EvolucionSanitaria;
    registradoPorCuentaId: string;
    archivoIds?: string[];
    creadoEn?: Date;
}

export interface ReconstituirSeguimientoSanitarioProps {
    id: string;
    observacionId: string;
    fechaHora: Date;
    evaluacion: string;
    evolucion: EvolucionSanitaria;
    registradoPorCuentaId: string;
    archivoIds: string[];
    creadoEn: Date;
}

export class SeguimientoSanitario {
    private readonly _id: string;
    private readonly _observacionId: string;
    private readonly _fechaHora: Date;
    private readonly _evaluacion: string;
    private readonly _evolucion: EvolucionSanitaria;
    private readonly _registradoPorCuentaId: string;
    private readonly _archivoIds: string[];
    private readonly _creadoEn: Date;

    private constructor(props: ReconstituirSeguimientoSanitarioProps) {
        this._id = props.id;
        this._observacionId = props.observacionId;
        this._fechaHora = props.fechaHora;
        this._evaluacion = props.evaluacion;
        this._evolucion = props.evolucion;
        this._registradoPorCuentaId = props.registradoPorCuentaId;
        this._archivoIds = [...props.archivoIds];
        this._creadoEn = props.creadoEn;
    }

    public static crear(props: CrearSeguimientoSanitarioProps): SeguimientoSanitario {
        if (!props.evaluacion || props.evaluacion.trim().length === 0) {
            throw new ErrorSeguimientoSanitarioInvalido('La evaluación del seguimiento sanitario es obligatoria.');
        }

        if (!props.evolucion || !Object.values(EvolucionSanitaria).includes(props.evolucion)) {
            throw new ErrorSeguimientoSanitarioInvalido('La evolución sanitaria informada no es válida.');
        }

        if (!props.registradoPorCuentaId || props.registradoPorCuentaId.trim() === '') {
            throw new ErrorSeguimientoSanitarioInvalido('Se debe identificar la cuenta que registra el seguimiento.');
        }

        const ahora = props.creadoEn ?? new Date();
        const fechaHora = props.fechaHora ?? ahora;

        return new SeguimientoSanitario({
            id: props.id,
            observacionId: props.observacionId,
            fechaHora,
            evaluacion: props.evaluacion.trim(),
            evolucion: props.evolucion,
            registradoPorCuentaId: props.registradoPorCuentaId.trim(),
            archivoIds: props.archivoIds ? [...new Set(props.archivoIds.map((a) => a.trim()))] : [],
            creadoEn: ahora,
        });
    }

    public static reconstituir(props: ReconstituirSeguimientoSanitarioProps): SeguimientoSanitario {
        return new SeguimientoSanitario(props);
    }

    public get id(): string {
        return this._id;
    }

    public get observacionId(): string {
        return this._observacionId;
    }

    public get fechaHora(): Date {
        return this._fechaHora;
    }

    public get evaluacion(): string {
        return this._evaluacion;
    }

    public get evolucion(): EvolucionSanitaria {
        return this._evolucion;
    }

    public get registradoPorCuentaId(): string {
        return this._registradoPorCuentaId;
    }

    public get archivoIds(): readonly string[] {
        return [...this._archivoIds];
    }

    public get creadoEn(): Date {
        return this._creadoEn;
    }
}
