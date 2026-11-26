import { Dinero, FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { TipoComponenteDevengo } from '../enumeraciones';
import { VigenciaTarifa } from '../objetos-valor';
import { ErrorTarifaRemuneracionInvalida } from '../errores';

export interface PropsCrearTarifaRemuneracion {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    concepto: string;
    tipoComponente: TipoComponenteDevengo;
    valorUnitario: Dinero;
    unidadMedida: string;
    vigencia: VigenciaTarifa;
    activo?: boolean;
}

export class TarifaRemuneracion {
    private _activo: boolean;

    private constructor(
        public readonly id: IdentificadorUuid,
        public readonly empresaId: IdentificadorUuid,
        public readonly concepto: string,
        public readonly tipoComponente: TipoComponenteDevengo,
        public readonly valorUnitario: Dinero,
        public readonly unidadMedida: string,
        public readonly vigencia: VigenciaTarifa,
        activo = true,
    ) {
        this._activo = activo;
    }

    public static crear(props: PropsCrearTarifaRemuneracion): TarifaRemuneracion {
        if (!props.concepto || props.concepto.trim().length === 0) {
            throw new ErrorTarifaRemuneracionInvalida('El concepto de la tarifa es obligatorio.');
        }

        if (props.concepto.trim().length > 200) {
            throw new ErrorTarifaRemuneracionInvalida('El concepto no puede superar los 200 caracteres.');
        }

        if (!props.valorUnitario || parseFloat(props.valorUnitario.monto) <= 0) {
            throw new ErrorTarifaRemuneracionInvalida('El valor unitario de la tarifa debe ser mayor a cero.');
        }

        if (!props.unidadMedida || props.unidadMedida.trim().length === 0) {
            throw new ErrorTarifaRemuneracionInvalida('La unidad de medida es obligatoria.');
        }

        if (!props.vigencia) {
            throw new ErrorTarifaRemuneracionInvalida('La vigencia de la tarifa es obligatoria.');
        }

        return new TarifaRemuneracion(
            props.id,
            props.empresaId,
            props.concepto.trim(),
            props.tipoComponente,
            props.valorUnitario,
            props.unidadMedida.trim().toUpperCase(),
            props.vigencia,
            props.activo ?? true,
        );
    }

    public static reconstituir(
        id: IdentificadorUuid,
        empresaId: IdentificadorUuid,
        concepto: string,
        tipoComponente: TipoComponenteDevengo,
        valorUnitario: Dinero,
        unidadMedida: string,
        vigencia: VigenciaTarifa,
        activo: boolean,
    ): TarifaRemuneracion {
        return new TarifaRemuneracion(id, empresaId, concepto, tipoComponente, valorUnitario, unidadMedida, vigencia, activo);
    }

    public get activo(): boolean {
        return this._activo;
    }

    public desactivar(): void {
        this._activo = false;
    }

    public activar(): void {
        this._activo = true;
    }

    public estaVigenteEn(fecha: FechaCivil): boolean {
        return this._activo && this.vigencia.estaVigenteEn(fecha);
    }
}
