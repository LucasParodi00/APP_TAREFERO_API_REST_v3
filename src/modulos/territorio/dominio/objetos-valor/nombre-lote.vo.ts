import { ErrorNombreLoteInvalido } from '../errores';

export class NombreLote {
    private readonly _valor: string;

    private constructor(valor: string) {
        this._valor = valor;
    }

    public static crear(valor: string): NombreLote {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorNombreLoteInvalido();
        }

        const recortado = valor.trim();
        if (recortado.length === 0 || recortado.length > 150) {
            throw new ErrorNombreLoteInvalido();
        }

        return new NombreLote(recortado);
    }

    get valor(): string {
        return this._valor;
    }
}
