import { Dinero, IdentificadorUuid } from '../../../../comun/dominio';
import { ModalidadRemuneracion } from '../enumeraciones';
import { ErrorModalidadRemuneracionInvalida } from '../errores';

export interface PropsCrearConfiguracionRemuneracion {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    empleadoId: IdentificadorUuid;
    modalidad: ModalidadRemuneracion;
    montoBase: Dinero | null;
}

export class ConfiguracionRemuneracion {
    private _modalidad: ModalidadRemuneracion;
    private _montoBase: Dinero | null;

    private constructor(
        public readonly id: IdentificadorUuid,
        public readonly empresaId: IdentificadorUuid,
        public readonly empleadoId: IdentificadorUuid,
        modalidad: ModalidadRemuneracion,
        montoBase: Dinero | null,
    ) {
        this._modalidad = modalidad;
        this._montoBase = montoBase;
    }

    public static crear(props: PropsCrearConfiguracionRemuneracion): ConfiguracionRemuneracion {
        this.validarMontoBase(props.modalidad, props.montoBase);

        return new ConfiguracionRemuneracion(props.id, props.empresaId, props.empleadoId, props.modalidad, props.montoBase);
    }

    public static reconstituir(
        id: IdentificadorUuid,
        empresaId: IdentificadorUuid,
        empleadoId: IdentificadorUuid,
        modalidad: ModalidadRemuneracion,
        montoBase: Dinero | null,
    ): ConfiguracionRemuneracion {
        return new ConfiguracionRemuneracion(id, empresaId, empleadoId, modalidad, montoBase);
    }

    public get modalidad(): ModalidadRemuneracion {
        return this._modalidad;
    }

    public get montoBase(): Dinero | null {
        return this._montoBase;
    }

    public actualizar(nuevaModalidad: ModalidadRemuneracion, nuevoMontoBase: Dinero | null): void {
        ConfiguracionRemuneracion.validarMontoBase(nuevaModalidad, nuevoMontoBase);
        this._modalidad = nuevaModalidad;
        this._montoBase = nuevoMontoBase;
    }

    private static validarMontoBase(modalidad: ModalidadRemuneracion, montoBase: Dinero | null): void {
        const requiereMontoBase = [
            ModalidadRemuneracion.MENSUAL,
            ModalidadRemuneracion.JORNAL,
            ModalidadRemuneracion.POR_HORA,
            ModalidadRemuneracion.MIXTA,
        ].includes(modalidad);

        if (requiereMontoBase) {
            if (!montoBase) {
                throw new ErrorModalidadRemuneracionInvalida(
                    `La modalidad "${modalidad}" requiere especificar un monto base obligatorio.`,
                );
            }
            if (parseFloat(montoBase.monto) < 0) {
                throw new ErrorModalidadRemuneracionInvalida('El monto base no puede ser negativo.');
            }
        }
    }
}
