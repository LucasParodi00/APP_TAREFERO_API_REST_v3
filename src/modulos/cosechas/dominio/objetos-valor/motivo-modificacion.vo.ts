import { ErrorHechoHistoricoInmutableException } from '../errores/errores-cosechas';

export class MotivoModificacion {
    private readonly _valor: string;

    constructor(valor: string) {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorHechoHistoricoInmutableException(
                'El motivo de modificación o anulación es obligatorio y no puede ser nulo.',
            );
        }

        const normalizado = valor.trim();
        if (normalizado.length < 3) {
            throw new ErrorHechoHistoricoInmutableException(
                'El motivo de modificación o anulación debe tener al menos 3 caracteres justificativos.',
            );
        }

        if (normalizado.length > 500) {
            throw new ErrorHechoHistoricoInmutableException(
                'El motivo de modificación o anulación no puede superar los 500 caracteres.',
            );
        }

        this._valor = normalizado;
    }

    get valor(): string {
        return this._valor;
    }

    public toString(): string {
        return this._valor;
    }
}
