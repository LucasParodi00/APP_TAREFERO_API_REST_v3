import { EstadoAsignacionTerritorial } from './estado-asignacion-territorial.enum';
import {
    TransicionAsignacionTerritorialInvalida,
    EliminacionAsignacionTerritorialNoPermitida,
} from '../errores/errores-identidad-acceso';

export interface PropiedadesCrearAsignacionTerritorial {
    id: string;
    empresaId: string;
    cuentaEmpresaId: string;
    chacraId: string;
    creadoEn?: Date;
    actualizadoEn?: Date;
}

export interface PropiedadesReconstituirAsignacionTerritorial {
    id: string;
    empresaId: string;
    cuentaEmpresaId: string;
    chacraId: string;
    estado: EstadoAsignacionTerritorial;
    version: number;
    creadoEn: Date;
    actualizadoEn: Date;
}

export class AsignacionTerritorialCapataz {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _cuentaEmpresaId: string;
    private readonly _chacraId: string;
    private _estado: EstadoAsignacionTerritorial;
    private _version: number;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;

    private constructor(props: PropiedadesReconstituirAsignacionTerritorial) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._cuentaEmpresaId = props.cuentaEmpresaId;
        this._chacraId = props.chacraId;
        this._estado = props.estado;
        this._version = props.version;
        this._creadoEn = props.creadoEn;
        this._actualizadoEn = props.actualizadoEn;
    }

    static crear(props: PropiedadesCrearAsignacionTerritorial): AsignacionTerritorialCapataz {
        const ahora = props.creadoEn ?? new Date();
        return new AsignacionTerritorialCapataz({
            id: props.id,
            empresaId: props.empresaId,
            cuentaEmpresaId: props.cuentaEmpresaId,
            chacraId: props.chacraId,
            estado: EstadoAsignacionTerritorial.ACTIVA,
            version: 1,
            creadoEn: ahora,
            actualizadoEn: props.actualizadoEn ?? ahora,
        });
    }

    static reconstituir(props: PropiedadesReconstituirAsignacionTerritorial): AsignacionTerritorialCapataz {
        return new AsignacionTerritorialCapataz(props);
    }

    get id(): string {
        return this._id;
    }

    get empresaId(): string {
        return this._empresaId;
    }

    get cuentaEmpresaId(): string {
        return this._cuentaEmpresaId;
    }

    get chacraId(): string {
        return this._chacraId;
    }

    get estado(): EstadoAsignacionTerritorial {
        return this._estado;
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

    estaActiva(): boolean {
        return this._estado === EstadoAsignacionTerritorial.ACTIVA;
    }

    inactivar(ahora: Date = new Date()): void {
        if (this._estado !== EstadoAsignacionTerritorial.ACTIVA) {
            throw new TransicionAsignacionTerritorialInvalida(
                'Solo se puede inactivar una asignación territorial en estado ACTIVA.',
            );
        }
        this._estado = EstadoAsignacionTerritorial.INACTIVA;
        this._version += 1;
        this._actualizadoEn = ahora;
    }

    reactivar(ahora: Date = new Date()): void {
        if (this._estado !== EstadoAsignacionTerritorial.INACTIVA) {
            throw new TransicionAsignacionTerritorialInvalida(
                'Solo se puede reactivar una asignación territorial en estado INACTIVA.',
            );
        }
        this._estado = EstadoAsignacionTerritorial.ACTIVA;
        this._version += 1;
        this._actualizadoEn = ahora;
    }

    eliminar(): never {
        throw new EliminacionAsignacionTerritorialNoPermitida();
    }
}
