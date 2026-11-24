import { ErrorSuperficieInvalida } from '../errores';

export class SuperficieHectareas {
    private readonly _valor: number;

    private constructor(valor: number) {
        this._valor = valor;
    }

    public static crear(raw: number): SuperficieHectareas {
        if (typeof raw !== 'number' || isNaN(raw) || !isFinite(raw)) {
            throw new ErrorSuperficieInvalida('La superficie debe ser un número válido.');
        }

        if (raw <= 0) {
            throw new ErrorSuperficieInvalida('La superficie en hectáreas debe ser un valor positivo mayor a 0.');
        }

        if (raw > 1000000) {
            throw new ErrorSuperficieInvalida('La superficie en hectáreas no puede superar 1.000.000 ha.');
        }

        // Redondear a 4 decimales
        const redondeado = Math.round(raw * 10000) / 10000;
        return new SuperficieHectareas(redondeado);
    }

    public get valor(): number {
        return this._valor;
    }

    public sumar(otra: SuperficieHectareas): SuperficieHectareas {
        return SuperficieHectareas.crear(this._valor + otra.valor);
    }

    public esMayorQue(otra: SuperficieHectareas | number): boolean {
        const val = typeof otra === 'number' ? otra : otra.valor;
        return this._valor > val;
    }
}
