import { ErrorDespachoInvalidoException } from '../errores/errores-cosechas';

export class RemitoTraslado {
    readonly valor: string;

    constructor(valor: string) {
        if (!valor || typeof valor !== 'string' || valor.trim().length === 0) {
            throw new ErrorDespachoInvalidoException('El número de remito de traslado no puede estar vacío.');
        }
        this.valor = valor.trim();
    }
}
