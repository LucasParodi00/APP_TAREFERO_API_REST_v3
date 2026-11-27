import { ErrorCorreccionInvalida } from '../errores/errores-labores';

export class MotivoCorreccion {
    private readonly _valor: string;

    constructor(valor: string) {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorCorreccionInvalida('El motivo de corrección es obligatorio.');
        }
        const normalizado = valor.trim();
        if (normalizado.length === 0 || normalizado.length > 500) {
            throw new ErrorCorreccionInvalida('El motivo de corrección debe tener entre 1 y 500 caracteres.');
        }
        this._valor = normalizado;
    }

    get valor(): string {
        return this._valor;
    }

    toString(): string {
        return this._valor;
    }

    equals(otro: MotivoCorreccion): boolean {
        return this._valor === otro._valor;
    }
}
