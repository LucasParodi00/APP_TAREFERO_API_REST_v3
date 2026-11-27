import { ErrorAnulacionInvalida } from '../errores/errores-labores';

export class MotivoAnulacion {
    private readonly _valor: string;

    constructor(valor: string) {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorAnulacionInvalida('El motivo de anulación es obligatorio.');
        }
        const normalizado = valor.trim();
        if (normalizado.length === 0 || normalizado.length > 500) {
            throw new ErrorAnulacionInvalida('El motivo de anulación debe tener entre 1 y 500 caracteres.');
        }
        this._valor = normalizado;
    }

    get valor(): string {
        return this._valor;
    }

    toString(): string {
        return this._valor;
    }

    equals(otro: MotivoAnulacion): boolean {
        return this._valor === otro._valor;
    }
}
