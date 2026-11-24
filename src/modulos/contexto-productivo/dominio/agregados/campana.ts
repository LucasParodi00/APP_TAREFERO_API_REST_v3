import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCampana, OrigenAlcanceCampana, EstadoCicloProductivo } from '../enumeraciones';
import { NombreCampana, PeriodoCampana } from '../objetos-valor';
import { AlcanceCampana, CicloProductivo } from '../entidades';
import { ErrorCampanaInvalida, ErrorCicloProductivoInvalido, ErrorCampanaConCiclosActivos } from '../errores';

export interface CrearCampanaProps {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    nombre: NombreCampana;
    periodo: PeriodoCampana;
}

export interface ReconstituirCampanaProps {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    nombre: NombreCampana;
    periodo: PeriodoCampana;
    estado: EstadoCampana;
    alcances?: AlcanceCampana[];
    ciclos?: CicloProductivo[];
    version?: number;
    creadoEn?: Date;
    actualizadoEn?: Date;
}

export interface AgregarAlcanceParams {
    id: IdentificadorUuid;
    loteId: IdentificadorUuid;
    implantacionId?: IdentificadorUuid | null;
}

export interface AmpliarAlcanceParams extends AgregarAlcanceParams {
    fechaAmpliacion?: string;
}

export interface FinalizarCicloCampanaParams {
    cicloId: IdentificadorUuid;
    fechaFin: string;
    motivo?: string | null;
}

export interface CerrarCampanaParams {
    fechaCierre: string;
}

export interface ReabrirCampanaParams {
    motivo: string;
}

export class Campana {
    private readonly _id: IdentificadorUuid;
    private readonly _empresaId: IdentificadorUuid;
    private _nombre: NombreCampana;
    private _periodo: PeriodoCampana;
    private _estado: EstadoCampana;
    private readonly _alcances: AlcanceCampana[];
    private readonly _ciclos: CicloProductivo[];
    private readonly _version: number;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;

    private constructor(props: ReconstituirCampanaProps) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._nombre = props.nombre;
        this._periodo = props.periodo;
        this._estado = props.estado;
        this._alcances = props.alcances ? [...props.alcances] : [];
        this._ciclos = props.ciclos ? [...props.ciclos] : [];
        this._version = props.version ?? 1;
        this._creadoEn = props.creadoEn ?? new Date();
        this._actualizadoEn = props.actualizadoEn ?? new Date();
    }

    public static crear(props: CrearCampanaProps): Campana {
        return new Campana({
            ...props,
            estado: EstadoCampana.BORRADOR,
            alcances: [],
            ciclos: [],
            version: 1,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });
    }

    public static reconstituir(props: ReconstituirCampanaProps): Campana {
        return new Campana(props);
    }

    public agregarAlcanceInicial(params: AgregarAlcanceParams): void {
        if (this._estado !== EstadoCampana.BORRADOR) {
            throw new ErrorCampanaInvalida('Solo se pueden definir alcances iniciales en campañas en estado borrador.');
        }

        this.validarAlcanceNoDuplicado(params.loteId, params.implantacionId);

        const alcance = AlcanceCampana.crear({
            id: params.id,
            campanaId: this._id,
            loteId: params.loteId,
            implantacionId: params.implantacionId ?? null,
            origen: OrigenAlcanceCampana.INICIAL,
            creadoEn: new Date(),
        });

        this._alcances.push(alcance);
        this._actualizadoEn = new Date();
    }

    public activar(): void {
        if (this._estado !== EstadoCampana.BORRADOR) {
            throw new ErrorCampanaInvalida('Solo una campaña en estado borrador puede ser activada.');
        }

        if (this._alcances.length === 0) {
            throw new ErrorCampanaInvalida('No se puede activar una campaña sin alcances configurados.');
        }

        this._estado = EstadoCampana.ACTIVA;

        for (const alcance of this._alcances) {
            if (alcance.implantacionId) {
                const yaTieneCiclo = this._ciclos.some(
                    (c) => c.implantacionId.valor === alcance.implantacionId!.valor && c.estado === EstadoCicloProductivo.ACTIVO,
                );

                if (!yaTieneCiclo) {
                    const ciclo = CicloProductivo.crear({
                        id: new IdentificadorUuid(randomUUID()),
                        campanaId: this._id,
                        implantacionId: alcance.implantacionId,
                        loteId: alcance.loteId,
                        fechaInicio: this._periodo.fechaInicio,
                    });
                    this._ciclos.push(ciclo);
                }
            }
        }

        this._actualizadoEn = new Date();
    }

    public ampliarAlcance(params: AmpliarAlcanceParams): void {
        if (this._estado !== EstadoCampana.ACTIVA) {
            throw new ErrorCampanaInvalida('Solo se pueden realizar ampliaciones de alcance sobre una campaña ACTIVA.');
        }

        this.validarAlcanceNoDuplicado(params.loteId, params.implantacionId);

        const alcance = AlcanceCampana.crear({
            id: params.id,
            campanaId: this._id,
            loteId: params.loteId,
            implantacionId: params.implantacionId ?? null,
            origen: OrigenAlcanceCampana.AMPLIACION,
            creadoEn: new Date(),
        });

        this._alcances.push(alcance);

        if (params.implantacionId) {
            const yaTieneCiclo = this._ciclos.some(
                (c) => c.implantacionId.valor === params.implantacionId!.valor && c.estado === EstadoCicloProductivo.ACTIVO,
            );

            if (!yaTieneCiclo) {
                const fechaInicioCiclo = params.fechaAmpliacion ?? this._periodo.fechaInicio;
                const ciclo = CicloProductivo.crear({
                    id: new IdentificadorUuid(randomUUID()),
                    campanaId: this._id,
                    implantacionId: params.implantacionId,
                    loteId: params.loteId,
                    fechaInicio: fechaInicioCiclo,
                });
                this._ciclos.push(ciclo);
            }
        }

        this._actualizadoEn = new Date();
    }

    public finalizarCiclo(params: FinalizarCicloCampanaParams): void {
        const ciclo = this._ciclos.find((c) => c.id.valor === params.cicloId.valor);
        if (!ciclo) {
            throw new ErrorCicloProductivoInvalido('El ciclo productivo no pertenece a esta campaña.');
        }

        ciclo.finalizar(params.fechaFin, params.motivo);
        this._actualizadoEn = new Date();
    }

    public cerrar(params: CerrarCampanaParams): void {
        if (this._estado !== EstadoCampana.ACTIVA) {
            throw new ErrorCampanaInvalida('Solo se puede cerrar una campaña que se encuentre ACTIVA.');
        }

        this._periodo.validarFechaCierre(params.fechaCierre);
        this._periodo = this._periodo.conFechaFinReal(params.fechaCierre);
        this._estado = EstadoCampana.CERRADA;

        for (const ciclo of this._ciclos) {
            if (ciclo.estado === EstadoCicloProductivo.ACTIVO) {
                ciclo.finalizar(params.fechaCierre, 'Cierre global de campaña');
            }
        }

        this._actualizadoEn = new Date();
    }

    public reabrir(params: ReabrirCampanaParams): void {
        if (this._estado !== EstadoCampana.CERRADA) {
            throw new ErrorCampanaInvalida('Solo se puede reabrir una campaña que se encuentre CERRADA.');
        }

        if (!params.motivo || params.motivo.trim().length === 0) {
            throw new ErrorCampanaInvalida('La reapertura de campaña requiere un motivo debidamente justificado.');
        }

        this._periodo = this._periodo.conFechaFinReal(null);
        this._estado = EstadoCampana.ACTIVA;
        this._actualizadoEn = new Date();
    }

    private validarAlcanceNoDuplicado(loteId: IdentificadorUuid, implantacionId?: IdentificadorUuid | null): void {
        const existe = this._alcances.some((a) => {
            const mismoLote = a.loteId.valor === loteId.valor;
            if (!mismoLote) return false;
            if (!implantacionId && !a.implantacionId) return true;
            return a.implantacionId?.valor === implantacionId?.valor;
        });

        if (existe) {
            throw new ErrorCampanaInvalida('Ya existe un alcance registrado para el mismo lote e implantación.');
        }
    }

    public estaBorrador(): boolean {
        return this._estado === EstadoCampana.BORRADOR;
    }

    public estaActiva(): boolean {
        return this._estado === EstadoCampana.ACTIVA;
    }

    public estaCerrada(): boolean {
        return this._estado === EstadoCampana.CERRADA;
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get empresaId(): IdentificadorUuid {
        return this._empresaId;
    }

    public get nombre(): NombreCampana {
        return this._nombre;
    }

    public get periodo(): PeriodoCampana {
        return this._periodo;
    }

    public get estado(): EstadoCampana {
        return this._estado;
    }

    public get alcances(): readonly AlcanceCampana[] {
        return [...this._alcances];
    }

    public get ciclos(): readonly CicloProductivo[] {
        return [...this._ciclos];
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
