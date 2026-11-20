import { ErrorVariedadInvalida } from '../errores';

export class CodigoVariedad {
    private constructor(private readonly _valor: string) {}

    public static crear(raw: string): CodigoVariedad {
        if (!raw || typeof raw !== 'string') {
            throw new ErrorVariedadInvalida('El código de variedad es obligatorio.');
        }

        const limpio = raw.trim().toUpperCase();

        if (limpio.length === 0 || limpio.length > 50) {
            throw new ErrorVariedadInvalida('El código de variedad debe tener entre 1 y 50 caracteres.');
        }

        return new CodigoVariedad(limpio);
    }

    public get valor(): string {
        return this._valor;
    }

    public equals(otro: CodigoVariedad): boolean {
        return otro ? this._valor === otro.valor : false;
    }
}
