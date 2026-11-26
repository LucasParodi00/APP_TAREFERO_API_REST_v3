import { v7 as uuidv7 } from 'uuid';
import { TipoMagnitud } from '../enumeraciones/tipo-magnitud.enum';
import { ErrorMagnitudRequerida } from '../errores/errores-labores';

export interface PropsMagnitudConfiguracion {
    id?: string;
    tipoMagnitud: TipoMagnitud;
    unidadId?: string | null;
    requeridaParaConfirmar: boolean;
    permiteAtribucionIndividual: boolean;
}

export class MagnitudConfiguracion {
    private readonly _id: string;
    private readonly _tipoMagnitud: TipoMagnitud;
    private readonly _unidadId: string | null;
    private readonly _requeridaParaConfirmar: boolean;
    private readonly _permiteAtribucionIndividual: boolean;

    private constructor(props: PropsMagnitudConfiguracion) {
        this._id = props.id ?? uuidv7();
        this._tipoMagnitud = props.tipoMagnitud;
        this._requeridaParaConfirmar = Boolean(props.requeridaParaConfirmar);
        this._permiteAtribucionIndividual = Boolean(props.permiteAtribucionIndividual);

        if (props.tipoMagnitud === TipoMagnitud.SUPERFICIE || props.tipoMagnitud === TipoMagnitud.CANTIDAD) {
            if (!props.unidadId || typeof props.unidadId !== 'string' || props.unidadId.trim().length === 0) {
                throw new ErrorMagnitudRequerida(
                    `Las magnitudes de tipo ${props.tipoMagnitud} requieren una unidad canónica válida.`,
                );
            }
            this._unidadId = props.unidadId.trim();
        } else {
            this._unidadId = null;
        }
    }

    static crear(props: PropsMagnitudConfiguracion): MagnitudConfiguracion {
        return new MagnitudConfiguracion(props);
    }

    static reconstituir(props: PropsMagnitudConfiguracion & { id: string }): MagnitudConfiguracion {
        return new MagnitudConfiguracion(props);
    }

    get id(): string {
        return this._id;
    }

    get tipoMagnitud(): TipoMagnitud {
        return this._tipoMagnitud;
    }

    get unidadId(): string | null {
        return this._unidadId;
    }

    get requeridaParaConfirmar(): boolean {
        return this._requeridaParaConfirmar;
    }

    get permiteAtribucionIndividual(): boolean {
        return this._permiteAtribucionIndividual;
    }
}
