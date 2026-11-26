import { ErrorContextoAgronomicoInvalidoException } from '../errores/errores-cosechas';

export class PartidaCosecha {
    readonly valor: string;

    constructor(valor: string) {
        if (!valor || typeof valor !== 'string' || valor.trim().length === 0) {
            throw new ErrorContextoAgronomicoInvalidoException('La partida de cosecha no puede estar vacía.');
        }
        this.valor = valor.trim();
    }
}
