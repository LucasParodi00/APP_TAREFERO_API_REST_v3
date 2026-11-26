import { ErrorUnidadHechoInvalidaException } from '../errores/errores-cosechas';

export class UnidadMedidaSnapshot {
    private readonly _unidadId: string;
    private readonly _codigo: string;
    private readonly _simbolo: string;
    private readonly _magnitud: string;

    constructor(unidadId: string, codigo: string, simbolo: string, magnitud: string) {
        if (!unidadId || typeof unidadId !== 'string' || unidadId.trim().length === 0) {
            throw new ErrorUnidadHechoInvalidaException('El identificador de la unidad canónica es obligatorio.');
        }
        if (!codigo || typeof codigo !== 'string' || codigo.trim().length === 0) {
            throw new ErrorUnidadHechoInvalidaException('El código de la unidad canónica es obligatorio.');
        }
        if (!simbolo || typeof simbolo !== 'string' || simbolo.trim().length === 0) {
            throw new ErrorUnidadHechoInvalidaException('El símbolo de la unidad canónica es obligatorio.');
        }
        if (!magnitud || typeof magnitud !== 'string' || magnitud.trim().length === 0) {
            throw new ErrorUnidadHechoInvalidaException('La magnitud de la unidad canónica es obligatoria.');
        }

        this._unidadId = unidadId.trim();
        this._codigo = codigo.trim().toUpperCase();
        this._simbolo = simbolo.trim();
        this._magnitud = magnitud.trim().toUpperCase();
    }

    get unidadId(): string {
        return this._unidadId;
    }

    get codigo(): string {
        return this._codigo;
    }

    get simbolo(): string {
        return this._simbolo;
    }

    get magnitud(): string {
        return this._magnitud;
    }

    public esIgualA(otra: UnidadMedidaSnapshot): boolean {
        return (
            this._unidadId === otra._unidadId &&
            this._codigo === otra._codigo &&
            this._simbolo === otra._simbolo &&
            this._magnitud === otra._magnitud
        );
    }
}
