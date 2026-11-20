import { CodigoLote, NombreLote } from '../objetos-valor';
import { EstadoLote, CondicionGeometricaLote, TipoSuelo, SistemaRiegoPrincipal } from '../enumeraciones';
import { VersionGeometrica } from '../entidades/version-geometrica';
import { ErrorChacraLoteInvalida, ErrorTransicionLoteInvalida } from '../errores';

export interface ParametrosCrearLote {
    id: string;
    empresaId: string;
    chacraId: string;
    codigo: CodigoLote;
    nombre: NombreLote;
    tipoSuelo?: TipoSuelo | null;
    sistemaRiego?: SistemaRiegoPrincipal | null;
    notas?: string | null;
    delimitacionInicial?: VersionGeometrica | null;
    creadoPor: string;
    creadoEn?: Date;
}

export interface ParametrosReconstituirLote {
    id: string;
    empresaId: string;
    chacraId: string;
    codigo: CodigoLote;
    nombre: NombreLote;
    estado: EstadoLote;
    tipoSuelo: TipoSuelo | null;
    sistemaRiego: SistemaRiegoPrincipal | null;
    notas: string | null;
    version: number;
    creadoEn: Date;
    actualizadoEn: Date;
    creadoPor: string;
    actualizadoPor: string;
    versionGeometricaVigente?: VersionGeometrica | null;
    versionesGeometricas?: VersionGeometrica[];
}

export interface ParametrosModificarDatosDescriptivosLote {
    nombre: NombreLote;
    tipoSuelo?: TipoSuelo | null;
    sistemaRiego?: SistemaRiegoPrincipal | null;
    notas?: string | null;
    actualizadoPor: string;
    actualizadoEn?: Date;
}

export class Lote {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _chacraId: string;
    private readonly _codigo: CodigoLote;
    private _nombre: NombreLote;
    private _estado: EstadoLote;
    private _tipoSuelo: TipoSuelo | null;
    private _sistemaRiego: SistemaRiegoPrincipal | null;
    private _notas: string | null;
    private _version: number;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;
    private readonly _creadoPor: string;
    private _actualizadoPor: string;
    private _versionGeometricaVigente: VersionGeometrica | null;
    private _versionesGeometricas: VersionGeometrica[];

    private constructor(params: ParametrosReconstituirLote) {
        this._id = params.id;
        this._empresaId = params.empresaId;
        this._chacraId = params.chacraId;
        this._codigo = params.codigo;
        this._nombre = params.nombre;
        this._estado = params.estado;
        this._tipoSuelo = params.tipoSuelo;
        this._sistemaRiego = params.sistemaRiego;
        this._notas = params.notas;
        this._version = params.version;
        this._creadoEn = params.creadoEn;
        this._actualizadoEn = params.actualizadoEn;
        this._creadoPor = params.creadoPor;
        this._actualizadoPor = params.actualizadoPor;
        this._versionGeometricaVigente = params.versionGeometricaVigente ?? null;
        this._versionesGeometricas = params.versionesGeometricas ? [...params.versionesGeometricas] : [];
    }

    public static crear(params: ParametrosCrearLote): Lote {
        if (!params.id || !params.empresaId || !params.chacraId) {
            throw new ErrorChacraLoteInvalida('El identificador, empresa y chacra del lote son obligatorios.');
        }

        const ahora = params.creadoEn ?? new Date();
        const versiones: VersionGeometrica[] = [];
        let versionVigente: VersionGeometrica | null = null;

        if (params.delimitacionInicial) {
            versionVigente = params.delimitacionInicial;
            versiones.push(params.delimitacionInicial);
        }

        return new Lote({
            id: params.id,
            empresaId: params.empresaId,
            chacraId: params.chacraId,
            codigo: params.codigo,
            nombre: params.nombre,
            estado: EstadoLote.ACTIVO,
            tipoSuelo: params.tipoSuelo ?? null,
            sistemaRiego: params.sistemaRiego ?? null,
            notas: params.notas?.trim() ?? null,
            version: 1,
            creadoEn: ahora,
            actualizadoEn: ahora,
            creadoPor: params.creadoPor,
            actualizadoPor: params.creadoPor,
            versionGeometricaVigente: versionVigente,
            versionesGeometricas: versiones,
        });
    }

    public static reconstituir(params: ParametrosReconstituirLote): Lote {
        return new Lote(params);
    }

    get id(): string {
        return this._id;
    }

    get empresaId(): string {
        return this._empresaId;
    }

    get chacraId(): string {
        return this._chacraId;
    }

    get codigo(): CodigoLote {
        return this._codigo;
    }

    get nombre(): NombreLote {
        return this._nombre;
    }

    get estado(): EstadoLote {
        return this._estado;
    }

    get tipoSuelo(): TipoSuelo | null {
        return this._tipoSuelo;
    }

    get sistemaRiego(): SistemaRiegoPrincipal | null {
        return this._sistemaRiego;
    }

    get notas(): string | null {
        return this._notas;
    }

    get version(): number {
        return this._version;
    }

    get creadoEn(): Date {
        return this._creadoEn;
    }

    get actualizadoEn(): Date {
        return this._actualizadoEn;
    }

    get creadoPor(): string {
        return this._creadoPor;
    }

    get actualizadoPor(): string {
        return this._actualizadoPor;
    }

    get versionGeometricaVigente(): VersionGeometrica | null {
        return this._versionGeometricaVigente;
    }

    get versionesGeometricas(): readonly VersionGeometrica[] {
        return this._versionesGeometricas;
    }

    get condicionGeometrica(): CondicionGeometricaLote {
        return this._versionGeometricaVigente ? CondicionGeometricaLote.DELIMITADO : CondicionGeometricaLote.SIN_DELIMITAR;
    }

    get superficieOficialHectareas(): number | null {
        return this._versionGeometricaVigente ? this._versionGeometricaVigente.superficieHectareas.valor : null;
    }

    public modificarDatosDescriptivos(params: ParametrosModificarDatosDescriptivosLote): void {
        this._nombre = params.nombre;
        this._tipoSuelo = params.tipoSuelo ?? null;
        this._sistemaRiego = params.sistemaRiego ?? null;
        this._notas = params.notas?.trim() ?? null;
        this._actualizadoPor = params.actualizadoPor;
        this._actualizadoEn = params.actualizadoEn ?? new Date();
        this._version += 1;
    }

    public delimitar(nuevaVersion: VersionGeometrica, actualizadoPor: string, fechaHora: Date = new Date()): void {
        if (this._versionGeometricaVigente) {
            this._versionGeometricaVigente.cerrarVigencia(fechaHora);
        }

        this._versionGeometricaVigente = nuevaVersion;
        this._versionesGeometricas.push(nuevaVersion);
        this._actualizadoPor = actualizadoPor;
        this._actualizadoEn = fechaHora;
        this._version += 1;
    }

    public inactivar(actualizadoPor: string, fechaHora: Date = new Date()): void {
        if (this._estado === EstadoLote.INACTIVO) {
            throw new ErrorTransicionLoteInvalida('El lote ya se encuentra inactivo.');
        }

        this._estado = EstadoLote.INACTIVO;
        this._actualizadoPor = actualizadoPor;
        this._actualizadoEn = fechaHora;
        this._version += 1;
    }

    public reactivar(actualizadoPor: string, fechaHora: Date = new Date()): void {
        if (this._estado === EstadoLote.ACTIVO) {
            throw new ErrorTransicionLoteInvalida('El lote ya se encuentra activo.');
        }

        this._estado = EstadoLote.ACTIVO;
        this._actualizadoPor = actualizadoPor;
        this._actualizadoEn = fechaHora;
        this._version += 1;
    }
}
