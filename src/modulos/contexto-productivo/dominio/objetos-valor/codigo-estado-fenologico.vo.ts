import { ErrorCodigoEstadoFenologicoInalterable } from '../errores';

export class CodigoEstadoFenologico {
    private constructor(private readonly _valor: string) {}

    public static crear(raw: string): CodigoEstadoFenologico {
        if (!raw || typeof raw !== 'string') {
            throw new ErrorCodigoEstadoFenologicoInalterable('El código de estado fenológico es obligatorio.');
        }

        const limpio = raw.trim().toUpperCase();

        if (limpio.length === 0 || limpio.length > 50) {
            throw new ErrorCodigoEstadoFenologicoInalterable(
                'El código de estado fenológico debe tener entre 1 y 50 caracteres.',
            );
        }

        return new CodigoEstadoFenologico(limpio);
    }

    public get valor(): string {
        return this._valor;
    }

    public equals(otro: CodigoEstadoFenologico): boolean {
        return otro ? this._valor === otro.valor : false;
    }
}
