import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCicloProductivo } from '../enumeraciones';
import { ErrorCicloProductivoInvalido } from '../errores';

export interface PropiedadesCicloProductivo {
    id: IdentificadorUuid;
    campanaId: IdentificadorUuid;
    implantacionId: IdentificadorUuid;
    loteId: IdentificadorUuid;
    estado?: EstadoCicloProductivo;
    fechaInicio: string;
    fechaFin?: string | null;
    motivoFinalizacion?: string | null;
    creadoEn?: Date;
    actualizadoEn?: Date;
}

export class CicloProductivo {
    private readonly _id: IdentificadorUuid;
    private readonly _campanaId: IdentificadorUuid;
    private readonly _implantacionId: IdentificadorUuid;
    private readonly _loteId: IdentificadorUuid;
    private _estado: EstadoCicloProductivo;
    private readonly _fechaInicio: string;
    private _fechaFin: string | null;
    private _motivoFinalizacion: string | null;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;

    private constructor(props: PropiedadesCicloProductivo) {
        this._id = props.id;
        this._campanaId = props.campanaId;
        this._implantacionId = props.implantacionId;
        this._loteId = props.loteId;
        this._estado = props.estado ?? EstadoCicloProductivo.ACTIVO;
        this._fechaInicio = props.fechaInicio.trim();
        this._fechaFin = props.fechaFin ?? null;
        this._motivoFinalizacion = props.motivoFinalizacion ? props.motivoFinalizacion.trim() : null;
        this._creadoEn = props.creadoEn ?? new Date();
        this._actualizadoEn = props.actualizadoEn ?? new Date();

        if (!/^\d{4}-\d{2}-\d{2}$/.test(this._fechaInicio)) {
            throw new ErrorCicloProductivoInvalido('El formato de fecha de inicio del ciclo debe ser AAAA-MM-DD.');
        }
    }

    public static crear(props: PropiedadesCicloProductivo): CicloProductivo {
        return new CicloProductivo({
            ...props,
            estado: EstadoCicloProductivo.ACTIVO,
            fechaFin: null,
            motivoFinalizacion: null,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });
    }

    public static reconstituir(props: PropiedadesCicloProductivo): CicloProductivo {
        return new CicloProductivo(props);
    }

    public finalizar(fechaFin: string, motivo?: string | null): void {
        if (this._estado !== EstadoCicloProductivo.ACTIVO) {
            throw new ErrorCicloProductivoInvalido('El ciclo productivo no se encuentra activo o ya fue finalizado.');
        }

        const fin = fechaFin.trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(fin)) {
            throw new ErrorCicloProductivoInvalido('El formato de fecha de finalización del ciclo debe ser AAAA-MM-DD.');
        }

        if (fin < this._fechaInicio) {
            throw new ErrorCicloProductivoInvalido(
                'La fecha de finalización del ciclo no puede ser anterior a la fecha de inicio.',
            );
        }

        this._estado = EstadoCicloProductivo.FINALIZADO;
        this._fechaFin = fin;
        this._motivoFinalizacion = motivo ? motivo.trim() : null;
        this._actualizadoEn = new Date();
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get campanaId(): IdentificadorUuid {
        return this._campanaId;
    }

    public get implantacionId(): IdentificadorUuid {
        return this._implantacionId;
    }

    public get loteId(): IdentificadorUuid {
        return this._loteId;
    }

    public get estado(): EstadoCicloProductivo {
        return this._estado;
    }

    public get fechaInicio(): string {
        return this._fechaInicio;
    }

    public get fechaFin(): string | null {
        return this._fechaFin;
    }

    public get motivoFinalizacion(): string | null {
        return this._motivoFinalizacion;
    }

    public get creadoEn(): Date {
        return this._creadoEn;
    }

    public get actualizadoEn(): Date {
        return this._actualizadoEn;
    }
}
