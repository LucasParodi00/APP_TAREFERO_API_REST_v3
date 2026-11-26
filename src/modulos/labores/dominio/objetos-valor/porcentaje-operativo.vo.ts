import { ErrorPorcentajeInvalido } from '../errores/errores-labores';

export class PorcentajeOperativo {
    readonly valor: number;

    constructor(valor: number) {
        if (typeof valor !== 'number' || isNaN(valor) || valor < 0 || valor > 100) {
            throw new ErrorPorcentajeInvalido('El porcentaje operativo debe ser un valor numérico entre 0 y 100.');
        }

        this.valor = Number(valor.toFixed(2));
        Object.freeze(this);
    }
}
