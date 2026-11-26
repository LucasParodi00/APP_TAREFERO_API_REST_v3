import { ErrorAtribucionIndividualInvalidaException } from '../errores/errores-cosechas';

export class CantidadProductiva {
    private readonly _valor: number;

    constructor(valor: number) {
        if (typeof valor !== 'number' || isNaN(valor) || !isFinite(valor) || valor <= 0) {
            throw new ErrorAtribucionIndividualInvalidaException(
                'La cantidad productiva debe ser un número positivo mayor que cero.',
            );
        }
        this._valor = Math.round(valor * 10000) / 10000;
    }

    get valor(): number {
        return this._valor;
    }

    public esIgualA(otra: CantidadProductiva): boolean {
        return Math.abs(this._valor - otra._valor) < 0.00001;
    }

    public toString(): string {
        return this._valor.toFixed(4);
    }
}
