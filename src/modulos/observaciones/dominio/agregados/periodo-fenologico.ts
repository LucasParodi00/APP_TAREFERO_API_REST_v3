import { EvaluacionFenologica } from '../enumeraciones';
import {
    ErrorEvaluacionFenologicaInvalida,
    ErrorTransicionFenologicaNoCronologica,
    ErrorCorreccionFenologicaInvalida,
    ErrorTransicionInvalida,
    ErrorVersionConflicto,
} from '../errores/errores-observaciones';

export interface HistorialCorreccionPeriodo {
    versionAnterior: number;
    motivoCambio: string;
    modificadoPorCuentaId: string;
    modificadoEn: Date;
    snapshot: Record<string, unknown>;
}

export interface IniciarPeriodoFenologicoProps {
    id: string;
    empresaId: string;
    implantacionId: string;
    estadoFenologicoId: string;
    fechaInicio: string; // Formato YYYY-MM-DD
    nota?: string | null;
    evaluacion?: EvaluacionFenologica | null;
    creadoEn?: Date;
}

export interface ReconstituirPeriodoFenologicoProps {
    id: string;
    empresaId: string;
    implantacionId: string;
    estadoFenologicoId: string;
    fechaInicio: string;
    fechaFin: string | null;
    nota: string | null;
    evaluacion: EvaluacionFenologica | null;
    version: number;
    creadoEn: Date;
    actualizadoEn: Date;
    historialCorrecciones?: HistorialCorreccionPeriodo[];
}

export class PeriodoFenologico {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _implantacionId: string;
    private _estadoFenologicoId: string;
    private _fechaInicio: string;
    private _fechaFin: string | null;
    private _nota: string | null;
    private _evaluacion: EvaluacionFenologica | null;
    private _version: number;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;
    private readonly _historialCorrecciones: HistorialCorreccionPeriodo[];

    private constructor(props: ReconstituirPeriodoFenologicoProps) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._implantacionId = props.implantacionId;
        this._estadoFenologicoId = props.estadoFenologicoId;
        this._fechaInicio = props.fechaInicio;
        this._fechaFin = props.fechaFin;
        this._nota = props.nota;
        this._evaluacion = props.evaluacion;
        this._version = props.version;
        this._creadoEn = props.creadoEn;
        this._actualizadoEn = props.actualizadoEn;
        this._historialCorrecciones = props.historialCorrecciones ? [...props.historialCorrecciones] : [];
    }

    public static iniciar(props: IniciarPeriodoFenologicoProps): PeriodoFenologico {
        if (!props.estadoFenologicoId || props.estadoFenologicoId.trim() === '') {
            throw new ErrorCorreccionFenologicaInvalida('El identificador del estado fenológico es obligatorio.');
        }

        if (!props.fechaInicio || props.fechaInicio.trim() === '') {
            throw new ErrorCorreccionFenologicaInvalida('La fecha de inicio del período fenológico es obligatoria.');
        }

        if (props.evaluacion && !Object.values(EvaluacionFenologica).includes(props.evaluacion)) {
            throw new ErrorEvaluacionFenologicaInvalida();
        }

        const ahora = props.creadoEn ?? new Date();

        return new PeriodoFenologico({
            id: props.id,
            empresaId: props.empresaId,
            implantacionId: props.implantacionId,
            estadoFenologicoId: props.estadoFenologicoId,
            fechaInicio: props.fechaInicio.trim(),
            fechaFin: null,
            nota: props.nota?.trim() || null,
            evaluacion: props.evaluacion || null,
            version: 1,
            creadoEn: ahora,
            actualizadoEn: ahora,
            historialCorrecciones: [],
        });
    }

    public static reconstituir(props: ReconstituirPeriodoFenologicoProps): PeriodoFenologico {
        return new PeriodoFenologico(props);
    }

    public get id(): string {
        return this._id;
    }

    public get empresaId(): string {
        return this._empresaId;
    }

    public get implantacionId(): string {
        return this._implantacionId;
    }

    public get estadoFenologicoId(): string {
        return this._estadoFenologicoId;
    }

    public get fechaInicio(): string {
        return this._fechaInicio;
    }

    public get fechaFin(): string | null {
        return this._fechaFin;
    }

    public get nota(): string | null {
        return this._nota;
    }

    public get evaluacion(): EvaluacionFenologica | null {
        return this._evaluacion;
    }

    public get version(): number {
        return this._version;
    }

    public get creadoEn(): Date {
        return this._creadoEn;
    }

    public get actualizadoEn(): Date {
        return this._actualizadoEn;
    }

    public get historialCorrecciones(): readonly HistorialCorreccionPeriodo[] {
        return [...this._historialCorrecciones];
    }

    public esVigente(): boolean {
        return this._fechaFin === null;
    }

    public finalizar(fechaFin: string, momento: Date): void {
        if (!this.esVigente()) {
            throw new ErrorTransicionInvalida('El período fenológico ya ha sido finalizado.');
        }

        const fechaFinNormalizada = fechaFin.trim();
        if (fechaFinNormalizada < this._fechaInicio) {
            throw new ErrorTransicionFenologicaNoCronologica(
                `La fecha de finalización (${fechaFinNormalizada}) no puede ser anterior a la fecha de inicio (${this._fechaInicio}).`,
            );
        }

        this._fechaFin = fechaFinNormalizada;
        this._actualizadoEn = momento;
    }

    public corregir(params: {
        estadoFenologicoId?: string;
        fechaInicio?: string;
        fechaFin?: string | null;
        nota?: string | null;
        evaluacion?: EvaluacionFenologica | null;
        motivo: string;
        modificadoPorCuentaId: string;
        versionEsperada: number;
        momento: Date;
    }): void {
        if (!params.motivo || params.motivo.trim().length < 5) {
            throw new ErrorCorreccionFenologicaInvalida(
                'El motivo de corrección es obligatorio y debe tener al menos 5 caracteres.',
            );
        }

        if (params.versionEsperada !== this._version) {
            throw new ErrorVersionConflicto(
                `Versión en conflicto. Esperada: ${params.versionEsperada}, actual: ${this._version}.`,
            );
        }

        if (
            params.evaluacion !== undefined &&
            params.evaluacion !== null &&
            !Object.values(EvaluacionFenologica).includes(params.evaluacion)
        ) {
            throw new ErrorEvaluacionFenologicaInvalida();
        }

        const nuevaFechaInicio = params.fechaInicio ? params.fechaInicio.trim() : this._fechaInicio;
        const nuevaFechaFin = params.fechaFin !== undefined ? (params.fechaFin ? params.fechaFin.trim() : null) : this._fechaFin;

        if (nuevaFechaFin && nuevaFechaFin < nuevaFechaInicio) {
            throw new ErrorCorreccionFenologicaInvalida(
                `La fecha de fin (${nuevaFechaFin}) no puede ser anterior al inicio (${nuevaFechaInicio}).`,
            );
        }

        // OBS-BR-005: Conserva la versión anterior inmutable con motivo, autor y fecha
        this._historialCorrecciones.push({
            versionAnterior: this._version,
            motivoCambio: params.motivo.trim(),
            modificadoPorCuentaId: params.modificadoPorCuentaId,
            modificadoEn: params.momento,
            snapshot: {
                estadoFenologicoId: this._estadoFenologicoId,
                fechaInicio: this._fechaInicio,
                fechaFin: this._fechaFin,
                nota: this._nota,
                evaluacion: this._evaluacion,
                actualizadoEn: this._actualizadoEn,
            },
        });

        if (params.estadoFenologicoId && params.estadoFenologicoId.trim() !== '') {
            this._estadoFenologicoId = params.estadoFenologicoId.trim();
        }
        this._fechaInicio = nuevaFechaInicio;
        this._fechaFin = nuevaFechaFin;

        if (params.nota !== undefined) {
            this._nota = params.nota ? params.nota.trim() : null;
        }

        if (params.evaluacion !== undefined) {
            this._evaluacion = params.evaluacion;
        }

        this._version += 1;
        this._actualizadoEn = params.momento;
    }
}
