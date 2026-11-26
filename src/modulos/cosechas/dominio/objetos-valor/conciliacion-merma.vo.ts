import { ErrorConciliacionDestinoInvalidaException } from '../errores/errores-cosechas';

export class ConciliacionMerma {
    readonly cantidadAceptada: number;
    readonly cantidadDiferencia: number;
    readonly motivoDiferencia?: string;

    constructor(cantidadDespachada: number, cantidadAceptada: number, motivoDiferencia?: string) {
        if (
            typeof cantidadAceptada !== 'number' ||
            isNaN(cantidadAceptada) ||
            !isFinite(cantidadAceptada) ||
            cantidadAceptada < 0
        ) {
            throw new ErrorConciliacionDestinoInvalidaException(
                'La cantidad aceptada en destino debe ser un número mayor o igual a cero.',
            );
        }

        this.cantidadAceptada = Math.round(cantidadAceptada * 10000) / 10000;
        this.cantidadDiferencia = Math.round((cantidadDespachada - cantidadAceptada) * 10000) / 10000;

        if (this.cantidadDiferencia !== 0) {
            if (!motivoDiferencia || typeof motivoDiferencia !== 'string' || motivoDiferencia.trim().length === 0) {
                throw new ErrorConciliacionDestinoInvalidaException(
                    'Si existe diferencia o merma entre lo despachado y lo recibido, el motivo es obligatorio.',
                );
            }
            this.motivoDiferencia = motivoDiferencia.trim();
        } else {
            this.motivoDiferencia = motivoDiferencia?.trim() || undefined;
        }
    }
}
