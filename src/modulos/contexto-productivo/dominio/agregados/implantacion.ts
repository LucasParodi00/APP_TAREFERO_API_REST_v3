import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoImplantacion } from '../enumeraciones';
import { SuperficieHectareas, SectorLote, FechaImplantacion } from '../objetos-valor';
import { ErrorImplantacionInvalida } from '../errores';

export interface RegistrarImplantacionProps {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    loteId: IdentificadorUuid;
    cultivoId: IdentificadorUuid;
    variedadId?: IdentificadorUuid | null;
    superficieHectareas: SuperficieHectareas;
    sector?: SectorLote | null;
    fechaImplantacion: FechaImplantacion;
}

export interface ReconstituirImplantacionProps {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    loteId: IdentificadorUuid;
    cultivoId: IdentificadorUuid;
    variedadId?: IdentificadorUuid | null;
    superficieHectareas: SuperficieHectareas;
    sector?: SectorLote | null;
    fechaImplantacion: FechaImplantacion;
    estado: EstadoImplantacion;
    fechaFinalizacion?: string | null;
    motivoFinalizacion?: string | null;
    version?: number;
    creadoEn?: Date;
    actualizadoEn?: Date;
}

export interface FinalizarImplantacionParams {
    fechaFinalizacion: string;
    motivo?: string | null;
}

export class Implantacion {
    private readonly _id: IdentificadorUuid;
    private readonly _empresaId: IdentificadorUuid;
    private readonly _loteId: IdentificadorUuid;
    private readonly _cultivoId: IdentificadorUuid;
    private readonly _variedadId: IdentificadorUuid | null;
    private readonly _superficieHectareas: SuperficieHectareas;
    private readonly _sector: SectorLote | null;
    private readonly _fechaImplantacion: FechaImplantacion;
    private _estado: EstadoImplantacion;
    private _fechaFinalizacion: string | null;
    private _motivoFinalizacion: string | null;
    private readonly _version: number;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;

    private constructor(props: ReconstituirImplantacionProps) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._loteId = props.loteId;
        this._cultivoId = props.cultivoId;
        this._variedadId = props.variedadId ?? null;
        this._superficieHectareas = props.superficieHectareas;
        this._sector = props.sector ?? null;
        this._fechaImplantacion = props.fechaImplantacion;
        this._estado = props.estado;
        this._fechaFinalizacion = props.fechaFinalizacion ?? null;
        this._motivoFinalizacion = props.motivoFinalizacion ? props.motivoFinalizacion.trim() : null;
        this._version = props.version ?? 1;
        this._creadoEn = props.creadoEn ?? new Date();
        this._actualizadoEn = props.actualizadoEn ?? new Date();
    }

    public static registrar(props: RegistrarImplantacionProps): Implantacion {
        return new Implantacion({
            ...props,
            estado: EstadoImplantacion.ACTIVA,
            fechaFinalizacion: null,
            motivoFinalizacion: null,
            version: 1,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });
    }

    public static reconstituir(props: ReconstituirImplantacionProps): Implantacion {
        return new Implantacion(props);
    }

    public finalizar(params: FinalizarImplantacionParams): void {
        if (this._estado !== EstadoImplantacion.ACTIVA) {
            throw new ErrorImplantacionInvalida('La implantación ya se encuentra finalizada.');
        }

        const fechaCierre = params.fechaFinalizacion.trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaCierre)) {
            throw new ErrorImplantacionInvalida('El formato de la fecha de finalización debe ser AAAA-MM-DD.');
        }

        if (fechaCierre < this._fechaImplantacion.valor) {
            throw new ErrorImplantacionInvalida('La fecha de finalización no puede ser anterior a la fecha de implantación.');
        }

        this._estado = EstadoImplantacion.FINALIZADA;
        this._fechaFinalizacion = fechaCierre;
        this._motivoFinalizacion = params.motivo ? params.motivo.trim() : null;
        this._actualizadoEn = new Date();
    }

    public estaActiva(): boolean {
        return this._estado === EstadoImplantacion.ACTIVA;
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get empresaId(): IdentificadorUuid {
        return this._empresaId;
    }

    public get loteId(): IdentificadorUuid {
        return this._loteId;
    }

    public get cultivoId(): IdentificadorUuid {
        return this._cultivoId;
    }

    public get variedadId(): IdentificadorUuid | null {
        return this._variedadId;
    }

    public get superficieHectareas(): SuperficieHectareas {
        return this._superficieHectareas;
    }

    public get sector(): SectorLote | null {
        return this._sector;
    }

    public get fechaImplantacion(): FechaImplantacion {
        return this._fechaImplantacion;
    }

    public get estado(): EstadoImplantacion {
        return this._estado;
    }

    public get fechaFinalizacion(): string | null {
        return this._fechaFinalizacion;
    }

    public get motivoFinalizacion(): string | null {
        return this._motivoFinalizacion;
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
}
