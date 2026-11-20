import { ErrorOrdenFenologicoInvalido } from '../errores';

export class OrdenEstadoFenologico {
    private constructor(private readonly _valor: number) {}

    public static crear(raw: number): OrdenEstadoFenologico {
        if (typeof raw !== 'number' || !Number.isInteger(raw) || raw <= 0) {
            throw new ErrorOrdenFenologicoInvalido(
                'El orden del estado fenológico debe ser un entero positivo (mayor o igual a 1).',
            );
        }

        return new OrdenEstadoFenologico(raw);
    }

    public get valor(): number {
        return this._valor;
    }

    public equals(otro: OrdenEstadoFenologico): boolean {
        return otro ? this._valor === otro.valor : false;
    }
}
