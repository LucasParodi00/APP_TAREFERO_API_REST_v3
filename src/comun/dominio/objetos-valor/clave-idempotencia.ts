import { ErrorClaveIdempotenciaInvalida } from '../errores/error-dominio.base';

export class ClaveIdempotencia {
    readonly valor: string;
    private static readonly LONGITUD_MAXIMA = 255;

    constructor(valor: string) {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorClaveIdempotenciaInvalida('La clave de idempotencia no puede ser vacía.');
        }

        const limpio = valor.trim();
        if (limpio.length === 0) {
            throw new ErrorClaveIdempotenciaInvalida('La clave de idempotencia no puede contener únicamente espacios.');
        }

        if (limpio.length > ClaveIdempotencia.LONGITUD_MAXIMA) {
            throw new ErrorClaveIdempotenciaInvalida(
                `La clave de idempotencia no puede exceder ${ClaveIdempotencia.LONGITUD_MAXIMA} caracteres.`,
            );
        }

        this.valor = limpio;
    }

    esIgualA(otra: ClaveIdempotencia): boolean {
        return this.valor === otra.valor;
    }

    toString(): string {
        return this.valor;
    }
}
