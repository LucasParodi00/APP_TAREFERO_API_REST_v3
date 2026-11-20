import { ErrorPuntoGeograficoInvalido } from '../errores/errores-observaciones';

export class PuntoGeografico {
    private readonly _latitud: number;
    private readonly _longitud: number;

    private constructor(latitud: number, longitud: number) {
        this._latitud = latitud;
        this._longitud = longitud;
    }

    public static crear(latitud: number, longitud: number): PuntoGeografico {
        if (
            typeof latitud !== 'number' ||
            typeof longitud !== 'number' ||
            Number.isNaN(latitud) ||
            Number.isNaN(longitud) ||
            latitud < -90 ||
            latitud > 90 ||
            longitud < -180 ||
            longitud > 180
        ) {
            throw new ErrorPuntoGeograficoInvalido();
        }

        return new PuntoGeografico(latitud, longitud);
    }

    get latitud(): number {
        return this._latitud;
    }

    get longitud(): number {
        return this._longitud;
    }

    public equals(otro?: PuntoGeografico | null): boolean {
        if (!otro) {
            return false;
        }
        return this._latitud === otro.latitud && this._longitud === otro.longitud;
    }
}
