import { ErrorCancelacionInvalida } from '../errores/errores-labores';

export class MotivoCancelacion {
    private readonly _valor: string;

    constructor(valor: string) {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorCancelacionInvalida('El motivo de cancelación es obligatorio.');
        }
        const normalizado = valor.trim();
        if (normalizado.length === 0 || normalizado.length > 500) {
            throw new ErrorCancelacionInvalida('El motivo de cancelación debe tener entre 1 y 500 caracteres.');
        }
        this._valor = normalizado;
    }

    get valor(): string {
        return this._valor;
    }

    toString(): string {
        return this._valor;
    }

    equals(otro: MotivoCancelacion): boolean {
        return this._valor === otro._valor;
    }
}
