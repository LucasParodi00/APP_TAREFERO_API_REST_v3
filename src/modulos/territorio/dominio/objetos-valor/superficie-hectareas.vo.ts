import { ErrorSuperficieLoteInvalida } from '../errores';

export class SuperficieHectareas {
    private readonly _valor: number;

    private constructor(valor: number) {
        this._valor = valor;
    }

    public static crear(valor: number): SuperficieHectareas {
        if (typeof valor !== 'number' || Number.isNaN(valor) || !Number.isFinite(valor) || valor <= 0) {
            throw new ErrorSuperficieLoteInvalida();
        }

        // Redondear a 4 decimales según especificación (decimal 12,4)
        const redondeado = Math.round(valor * 10000) / 10000;
        return new SuperficieHectareas(redondeado);
    }

    get valor(): number {
        return this._valor;
    }
}
