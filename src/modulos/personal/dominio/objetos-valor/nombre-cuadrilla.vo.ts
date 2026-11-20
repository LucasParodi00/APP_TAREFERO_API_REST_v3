import { ErrorDatoPersonalInvalido } from '../errores';

export class NombreCuadrilla {
    private static readonly LONGITUD_MAXIMA = 150;

    private constructor(private readonly _valor: string) {}

    public static crear(valor: string): NombreCuadrilla {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorDatoPersonalInvalido('El nombre de la Cuadrilla no puede estar vacío.');
        }

        const normalizado = valor.trim();
        if (normalizado.length === 0) {
            throw new ErrorDatoPersonalInvalido('El nombre de la Cuadrilla no puede estar vacío.');
        }

        if (normalizado.length > this.LONGITUD_MAXIMA) {
            throw new ErrorDatoPersonalInvalido(
                `El nombre de la Cuadrilla no puede superar los ${this.LONGITUD_MAXIMA} caracteres.`,
            );
        }

        return new NombreCuadrilla(normalizado);
    }

    public get valor(): string {
        return this._valor;
    }

    public esIgualA(otro: NombreCuadrilla): boolean {
        return this._valor === otro.valor;
    }

    public toString(): string {
        return this._valor;
    }
}
