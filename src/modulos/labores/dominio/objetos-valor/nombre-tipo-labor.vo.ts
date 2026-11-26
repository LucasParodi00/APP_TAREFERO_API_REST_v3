import { ErrorTipoLaborInvalido } from '../errores/errores-labores';

export class NombreTipoLabor {
    private readonly _valor: string;

    constructor(valor: string) {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorTipoLaborInvalido('El nombre del Tipo de Labor es obligatorio.');
        }
        const normalizado = valor.trim();
        if (normalizado.length === 0 || normalizado.length > 150) {
            throw new ErrorTipoLaborInvalido('El nombre del Tipo de Labor debe tener entre 1 y 150 caracteres.');
        }
        this._valor = normalizado;
    }

    get valor(): string {
        return this._valor;
    }

    equals(otro: NombreTipoLabor): boolean {
        return this._valor.toLowerCase() === otro._valor.toLowerCase();
    }

    toString(): string {
        return this._valor;
    }
}
