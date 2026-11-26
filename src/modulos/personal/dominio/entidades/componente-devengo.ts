import { randomUUID } from 'crypto';
import { Dinero } from '../../../../comun/dominio';
import { TipoComponenteDevengo } from '../enumeraciones';
import { OrigenVersionado } from '../objetos-valor';

export interface PropsCrearComponenteDevengo {
    id?: string;
    tipo: TipoComponenteDevengo;
    descripcion: string;
    cantidad: number;
    valorUnitario: Dinero;
    origen: OrigenVersionado;
}

export interface PropsReconstituirComponenteDevengo {
    id: string;
    tipo: TipoComponenteDevengo;
    descripcion: string;
    cantidad: number;
    valorUnitario: Dinero;
    subtotal: Dinero;
    origen: OrigenVersionado;
}

export class ComponenteDevengo {
    public readonly id: string;
    public readonly tipo: TipoComponenteDevengo;
    public readonly descripcion: string;
    public readonly cantidad: number;
    public readonly valorUnitario: Dinero;
    public readonly subtotal: Dinero;
    public readonly origen: OrigenVersionado;

    private constructor(props: PropsReconstituirComponenteDevengo) {
        this.id = props.id;
        this.tipo = props.tipo;
        this.descripcion = props.descripcion;
        this.cantidad = props.cantidad;
        this.valorUnitario = props.valorUnitario;
        this.subtotal = props.subtotal;
        this.origen = props.origen;
        Object.freeze(this);
    }

    public static crear(props: PropsCrearComponenteDevengo): ComponenteDevengo {
        const id = props.id ?? randomUUID();
        const montoUnitarioNum = parseFloat(props.valorUnitario.monto);
        const subtotalCalculado = this.redondearHalfUp(props.cantidad * montoUnitarioNum, 2);
        const subtotal = new Dinero(subtotalCalculado, props.valorUnitario.moneda);

        return new ComponenteDevengo({
            id,
            tipo: props.tipo,
            descripcion: props.descripcion,
            cantidad: props.cantidad,
            valorUnitario: props.valorUnitario,
            subtotal,
            origen: props.origen,
        });
    }

    public static reconstituir(props: PropsReconstituirComponenteDevengo): ComponenteDevengo {
        return new ComponenteDevengo(props);
    }

    private static redondearHalfUp(valor: number, decimales = 2): string {
        const factor = Math.pow(10, decimales);
        const n = Math.round(Number((Math.abs(valor) * factor).toFixed(8)));
        const redondeado = (Math.sign(valor) * n) / factor;
        return redondeado.toFixed(decimales);
    }
}
