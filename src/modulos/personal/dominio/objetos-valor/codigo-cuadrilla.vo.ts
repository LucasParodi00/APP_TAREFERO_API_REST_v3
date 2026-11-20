import { ErrorCodigoCuadrillaInvalido, ErrorCodigosCuadrillaAgotados } from '../errores';

export class CodigoCuadrilla {
    private static readonly REGEX_CODIGO = /^[A-Z](0[1-9]|[1-9][0-9])$/;
    private static readonly TOTAL_CODIGOS = 26 * 99; // 2574 (A01 a Z99)

    private constructor(private readonly _valor: string) {}

    public static crear(valor: string): CodigoCuadrilla {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorCodigoCuadrillaInvalido(String(valor));
        }

        const normalizado = valor.trim().toUpperCase();
        if (!this.REGEX_CODIGO.test(normalizado)) {
            throw new ErrorCodigoCuadrillaInvalido(normalizado);
        }

        return new CodigoCuadrilla(normalizado);
    }

    public static desdeOrdinal(ordinal: number): CodigoCuadrilla {
        if (!Number.isInteger(ordinal) || ordinal < 1) {
            throw new ErrorCodigoCuadrillaInvalido(String(ordinal));
        }

        if (ordinal > this.TOTAL_CODIGOS) {
            throw new ErrorCodigosCuadrillaAgotados();
        }

        const letraIdx = Math.floor((ordinal - 1) / 99);
        const numero = ((ordinal - 1) % 99) + 1;
        const letra = String.fromCharCode(65 + letraIdx);
        const numeroStr = String(numero).padStart(2, '0');

        return new CodigoCuadrilla(`${letra}${numeroStr}`);
    }

    public aOrdinal(): number {
        const letraIdx = this._valor.charCodeAt(0) - 65;
        const numero = parseInt(this._valor.substring(1), 10);
        return letraIdx * 99 + numero;
    }

    public get valor(): string {
        return this._valor;
    }

    public esIgualA(otro: CodigoCuadrilla): boolean {
        return this._valor === otro.valor;
    }

    public toString(): string {
        return this._valor;
    }
}
