import { ErrorTipoLaborInvalido } from '../errores/errores-labores';

export class CodigoTipoLabor {
    private readonly _valor: string;

    constructor(valor: string) {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorTipoLaborInvalido('El código del Tipo de Labor es obligatorio.');
        }
        const normalizado = valor.trim().toUpperCase();
        if (normalizado.length === 0 || normalizado.length > 50) {
            throw new ErrorTipoLaborInvalido('El código del Tipo de Labor debe tener entre 1 y 50 caracteres.');
        }
        this._valor = normalizado;
    }

    get valor(): string {
        return this._valor;
    }

    equals(otro: CodigoTipoLabor): boolean {
        return this._valor === otro._valor;
    }

    toString(): string {
        return this._valor;
    }
}
