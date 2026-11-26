import { ErrorCantidadIndividualInvalida } from '../errores/errores-labores';

export class CantidadIndividual {
    readonly cantidad: number;
    readonly unidadId: string | null;

    constructor(cantidad: number, unidadId?: string | null) {
        if (typeof cantidad !== 'number' || isNaN(cantidad) || cantidad < 0) {
            throw new ErrorCantidadIndividualInvalida(
                'La cantidad individual declarada debe ser un número mayor o igual a cero.',
            );
        }

        this.cantidad = Number(cantidad.toFixed(4));
        this.unidadId = unidadId ? unidadId.trim().toLowerCase() : null;
        Object.freeze(this);
    }
}
