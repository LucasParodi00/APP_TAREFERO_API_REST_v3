import { PartidaCosecha } from '../objetos-valor/partida-cosecha.vo';
import { UnidadMedidaSnapshot } from '../objetos-valor/unidad-medida-snapshot.vo';
import { ErrorLineaCosechaInvalidaException } from '../errores/errores-cosechas';

export interface ParametrosCrearLineaCosecha {
    id: string;
    cosechaId: string;
    productoId: string;
    partida: PartidaCosecha;
    clasificacion: string;
    cantidadTotal: number;
    unidad: UnidadMedidaSnapshot;
    cantidadAlmacenada?: number;
    cantidadDespachada?: number;
}

export class LineaCosecha {
    readonly id: string;
    readonly cosechaId: string;
    readonly productoId: string;
    readonly partida: PartidaCosecha;
    readonly clasificacion: string;
    readonly cantidadTotal: number;
    readonly unidad: UnidadMedidaSnapshot;
    private _cantidadAlmacenada: number;
    private _cantidadDespachada: number;

    private constructor(params: ParametrosCrearLineaCosecha) {
        if (typeof params.cantidadTotal !== 'number' || isNaN(params.cantidadTotal) || params.cantidadTotal <= 0) {
            throw new ErrorLineaCosechaInvalidaException('La cantidad total de la línea debe ser un número positivo.');
        }

        const almacenada = params.cantidadAlmacenada ?? 0;
        const despachada = params.cantidadDespachada ?? 0;

        if (almacenada < 0 || despachada < 0 || almacenada + despachada > params.cantidadTotal) {
            throw new ErrorLineaCosechaInvalidaException('Las cantidades asignadas exceden el total cosechado.');
        }

        this.id = params.id;
        this.cosechaId = params.cosechaId;
        this.productoId = params.productoId;
        this.partida = params.partida;
        this.clasificacion = params.clasificacion?.trim() || 'ESTANDAR';
        this.cantidadTotal = Math.round(params.cantidadTotal * 10000) / 10000;
        this.unidad = params.unidad;
        this._cantidadAlmacenada = Math.round(almacenada * 10000) / 10000;
        this._cantidadDespachada = Math.round(despachada * 10000) / 10000;
    }

    static crear(params: ParametrosCrearLineaCosecha): LineaCosecha {
        return new LineaCosecha(params);
    }

    static reconstituir(params: ParametrosCrearLineaCosecha): LineaCosecha {
        return new LineaCosecha(params);
    }

    get cantidadAlmacenada(): number {
        return this._cantidadAlmacenada;
    }

    get cantidadDespachada(): number {
        return this._cantidadDespachada;
    }

    get cantidadDisponible(): number {
        return Math.round((this.cantidadTotal - this._cantidadAlmacenada - this._cantidadDespachada) * 10000) / 10000;
    }

    asignarAlmacenamiento(cantidad: number): void {
        if (cantidad <= 0 || cantidad > this.cantidadDisponible) {
            throw new ErrorLineaCosechaInvalidaException('Cantidad a almacenar excede la disponible.');
        }
        this._cantidadAlmacenada = Math.round((this._cantidadAlmacenada + cantidad) * 10000) / 10000;
    }

    asignarDespacho(cantidad: number): void {
        if (cantidad <= 0 || cantidad > this.cantidadDisponible) {
            throw new ErrorLineaCosechaInvalidaException('Cantidad a despachar excede la disponible.');
        }
        this._cantidadDespachada = Math.round((this._cantidadDespachada + cantidad) * 10000) / 10000;
    }
}
