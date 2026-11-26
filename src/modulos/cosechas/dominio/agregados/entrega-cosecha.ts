import { LineaEntrega } from '../entidades/linea-entrega';
import { RecepcionConciliacion } from '../entidades/recepcion-conciliacion';
import { EstadoEntrega } from '../enumeraciones/estado-entrega.enum';
import { RemitoTraslado } from '../objetos-valor/remito-traslado.vo';
import { TrazabilidadTransporte } from '../objetos-valor/trazabilidad-transporte.vo';
import { PartidaCosecha } from '../objetos-valor/partida-cosecha.vo';
import { UnidadMedidaSnapshot } from '../objetos-valor/unidad-medida-snapshot.vo';
import { ConciliacionMerma } from '../objetos-valor/conciliacion-merma.vo';
import { ErrorDespachoInvalidoException, ErrorEstadoEntregaInvalidoException } from '../errores/errores-cosechas';

export interface ParametroLineaDespachoDto {
    id?: string;
    lineaCosechaId: string;
    cosechaId: string;
    productoId: string;
    partida: string | PartidaCosecha;
    cantidadDespachada: number;
    unidad: UnidadMedidaSnapshot;
}

export interface ParametrosCrearDespacho {
    id: string;
    empresaId: string;
    numeroRemito: RemitoTraslado;
    destinoTerceroId: string;
    fechaSalida: Date;
    transporte: TrazabilidadTransporte;
    lineas: ParametroLineaDespachoDto[];
}

export interface ParametrosReconstituirEntrega {
    id: string;
    empresaId: string;
    numeroRemito: RemitoTraslado;
    destinoTerceroId: string;
    fechaSalida: Date;
    transporte: TrazabilidadTransporte;
    estado: EstadoEntrega;
    lineas: LineaEntrega[];
    recepcion?: RecepcionConciliacion;
}

export interface ParametrosAsentarRecepcion {
    id: string;
    fechaRecepcion: Date;
    cantidadAceptada: number;
    motivoDiferencia?: string;
    ticketDestinoArchivoId?: string;
}

export class EntregaCosecha {
    readonly id: string;
    readonly empresaId: string;
    readonly numeroRemito: RemitoTraslado;
    readonly destinoTerceroId: string;
    readonly fechaSalida: Date;
    readonly transporte: TrazabilidadTransporte;
    private _estado: EstadoEntrega;
    private readonly _lineas: LineaEntrega[];
    private _recepcion?: RecepcionConciliacion;

    private constructor(params: ParametrosReconstituirEntrega) {
        this.id = params.id;
        this.empresaId = params.empresaId;
        this.numeroRemito = params.numeroRemito;
        this.destinoTerceroId = params.destinoTerceroId;
        this.fechaSalida = params.fechaSalida;
        this.transporte = params.transporte;
        this._estado = params.estado;
        this._lineas = [...params.lineas];
        this._recepcion = params.recepcion;
    }

    static crearDespacho(params: ParametrosCrearDespacho): EntregaCosecha {
        if (!params.empresaId || params.empresaId.trim().length === 0) {
            throw new ErrorDespachoInvalidoException('La empresa es obligatoria para emitir un despacho.');
        }

        if (!params.destinoTerceroId || params.destinoTerceroId.trim().length === 0) {
            throw new ErrorDespachoInvalidoException('El destino receptor es obligatorio para emitir un despacho.');
        }

        if (!params.lineas || params.lineas.length === 0) {
            throw new ErrorDespachoInvalidoException('El despacho debe incluir al menos una línea de cosecha.');
        }

        let idx = 1;
        const lineas = params.lineas.map((l) => {
            const partidaVo = l.partida instanceof PartidaCosecha ? l.partida : new PartidaCosecha(l.partida);
            const lineaId = l.id || `${params.id}-lin-${idx++}`;
            return LineaEntrega.crear({
                id: lineaId,
                entregaId: params.id,
                lineaCosechaId: l.lineaCosechaId,
                cosechaId: l.cosechaId,
                productoId: l.productoId,
                partida: partidaVo,
                cantidadDespachada: l.cantidadDespachada,
                unidad: l.unidad,
            });
        });

        return new EntregaCosecha({
            id: params.id,
            empresaId: params.empresaId,
            numeroRemito: params.numeroRemito,
            destinoTerceroId: params.destinoTerceroId,
            fechaSalida: params.fechaSalida,
            transporte: params.transporte,
            estado: EstadoEntrega.DESPACHADO,
            lineas,
        });
    }

    static reconstituir(params: ParametrosReconstituirEntrega): EntregaCosecha {
        return new EntregaCosecha(params);
    }

    get estado(): EstadoEntrega {
        return this._estado;
    }

    get lineas(): ReadonlyArray<LineaEntrega> {
        return [...this._lineas];
    }

    get recepcion(): RecepcionConciliacion | undefined {
        return this._recepcion;
    }

    get totalDespachado(): number {
        return Math.round(this._lineas.reduce((acc, l) => acc + l.cantidadDespachada, 0) * 10000) / 10000;
    }

    asentarRecepcionYConciliacion(params: ParametrosAsentarRecepcion): RecepcionConciliacion {
        if (this._estado === EstadoEntrega.CONCILIADO) {
            throw new ErrorEstadoEntregaInvalidoException('La entrega ya ha sido conciliada en destino.');
        }

        const conciliacion = new ConciliacionMerma(this.totalDespachado, params.cantidadAceptada, params.motivoDiferencia);

        const recepcion = RecepcionConciliacion.crear({
            id: params.id,
            entregaId: this.id,
            fechaRecepcion: params.fechaRecepcion,
            conciliacion,
            ticketDestinoArchivoId: params.ticketDestinoArchivoId,
        });

        this._recepcion = recepcion;
        this._estado = EstadoEntrega.CONCILIADO;

        return recepcion;
    }
}
