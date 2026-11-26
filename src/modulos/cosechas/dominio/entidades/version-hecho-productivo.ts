import { CantidadProductiva } from '../objetos-valor/cantidad-productiva.vo';
import { UnidadMedidaSnapshot } from '../objetos-valor/unidad-medida-snapshot.vo';
import { EstadoConfirmacionHecho } from '../enumeraciones/estado-confirmacion-hecho.enum';
import { ErrorUnidadHechoInvalidaException } from '../errores/errores-cosechas';

export interface ParametrosCrearVersionHecho {
    id: string;
    numero: number;
    cantidad: CantidadProductiva;
    unidad: UnidadMedidaSnapshot;
    estadoConfirmacion: EstadoConfirmacionHecho;
    creadoEn: Date;
}

export class VersionHechoProductivo {
    private readonly _id: string;
    private readonly _numero: number;
    private readonly _cantidad: CantidadProductiva;
    private readonly _unidad: UnidadMedidaSnapshot;
    private _estadoConfirmacion: EstadoConfirmacionHecho;
    private readonly _creadoEn: Date;

    constructor(params: ParametrosCrearVersionHecho) {
        if (!params.id || typeof params.id !== 'string') {
            throw new ErrorUnidadHechoInvalidaException('El identificador de la versión es obligatorio.');
        }
        if (!params.numero || params.numero < 1) {
            throw new ErrorUnidadHechoInvalidaException('El número de versión debe ser un entero positivo mayor o igual a 1.');
        }

        this._id = params.id;
        this._numero = params.numero;
        this._cantidad = params.cantidad;
        this._unidad = params.unidad;
        this._estadoConfirmacion = params.estadoConfirmacion;
        this._creadoEn = params.creadoEn;
    }

    get id(): string {
        return this._id;
    }

    get numero(): number {
        return this._numero;
    }

    get cantidad(): CantidadProductiva {
        return this._cantidad;
    }

    get unidad(): UnidadMedidaSnapshot {
        return this._unidad;
    }

    get estadoConfirmacion(): EstadoConfirmacionHecho {
        return this._estadoConfirmacion;
    }

    get creadoEn(): Date {
        return new Date(this._creadoEn.getTime());
    }

    public marcarConfirmado(): void {
        this._estadoConfirmacion = EstadoConfirmacionHecho.CONFIRMADO;
    }

    public marcarAnulado(): void {
        this._estadoConfirmacion = EstadoConfirmacionHecho.ANULADO;
    }
}
