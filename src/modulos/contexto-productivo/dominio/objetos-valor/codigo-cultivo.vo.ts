import { ErrorCultivoDuplicado } from '../errores';

export class CodigoCultivo {
    private constructor(private readonly _valor: string) {}

    public static crear(raw: string): CodigoCultivo {
        if (!raw || typeof raw !== 'string') {
            throw new ErrorCultivoDuplicado('El código de cultivo es obligatorio.');
        }

        const limpio = raw.trim().toUpperCase();

        if (limpio.length === 0 || limpio.length > 50) {
            throw new ErrorCultivoDuplicado('El código de cultivo debe tener entre 1 y 50 caracteres.');
        }

        return new CodigoCultivo(limpio);
    }

    public get valor(): string {
        return this._valor;
    }

    public equals(otro: CodigoCultivo): boolean {
        return otro ? this._valor === otro.valor : false;
    }
}
