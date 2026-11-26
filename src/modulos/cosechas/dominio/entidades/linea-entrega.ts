import { PartidaCosecha } from '../objetos-valor/partida-cosecha.vo';
import { UnidadMedidaSnapshot } from '../objetos-valor/unidad-medida-snapshot.vo';
import { ErrorDespachoInvalidoException } from '../errores/errores-cosechas';

export interface ParametrosCrearLineaEntrega {
    id: string;
    entregaId: string;
    lineaCosechaId: string;
    cosechaId: string;
    productoId: string;
    partida: PartidaCosecha;
    cantidadDespachada: number;
    unidad: UnidadMedidaSnapshot;
}

export class LineaEntrega {
    readonly id: string;
    readonly entregaId: string;
    readonly lineaCosechaId: string;
    readonly cosechaId: string;
    readonly productoId: string;
    readonly partida: PartidaCosecha;
    readonly cantidadDespachada: number;
    readonly unidad: UnidadMedidaSnapshot;

    private constructor(params: ParametrosCrearLineaEntrega) {
        if (typeof params.cantidadDespachada !== 'number' || isNaN(params.cantidadDespachada) || params.cantidadDespachada <= 0) {
            throw new ErrorDespachoInvalidoException('La cantidad despachada de la línea de entrega debe ser positiva.');
        }

        this.id = params.id;
        this.entregaId = params.entregaId;
        this.lineaCosechaId = params.lineaCosechaId;
        this.cosechaId = params.cosechaId;
        this.productoId = params.productoId;
        this.partida = params.partida;
        this.cantidadDespachada = Math.round(params.cantidadDespachada * 10000) / 10000;
        this.unidad = params.unidad;
    }

    static crear(params: ParametrosCrearLineaEntrega): LineaEntrega {
        return new LineaEntrega(params);
    }

    static reconstituir(params: ParametrosCrearLineaEntrega): LineaEntrega {
        return new LineaEntrega(params);
    }
}
