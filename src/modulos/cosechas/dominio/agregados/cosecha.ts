import { LineaCosecha } from '../entidades/linea-cosecha';
import { PesajeCosecha } from '../entidades/pesaje-cosecha';
import { EstadoCosecha } from '../enumeraciones/estado-cosecha.enum';
import { MomentoPesaje } from '../enumeraciones/momento-pesaje.enum';
import { ContextoAgronomicoSnapshot } from '../objetos-valor/contexto-agronomico-snapshot.vo';
import { PartidaCosecha } from '../objetos-valor/partida-cosecha.vo';
import { UnidadMedidaSnapshot } from '../objetos-valor/unidad-medida-snapshot.vo';
import { PesadaBascula } from '../objetos-valor/pesada-bascula.vo';
import {
    ErrorContextoAgronomicoInvalidoException,
    ErrorEstadoCosechaInvalidoException,
    ErrorLineaCosechaInvalidaException,
} from '../errores/errores-cosechas';

export interface ParametroLineaInicialCosecha {
    id?: string;
    productoId: string;
    partida: string | PartidaCosecha;
    clasificacion?: string;
    cantidadTotal: number;
    unidad: UnidadMedidaSnapshot;
}

export interface ParametrosCrearCosecha {
    id: string;
    empresaId: string;
    fecha: Date;
    responsableId: string;
    contextoAgronomico: ContextoAgronomicoSnapshot;
    lineasIniciales: ParametroLineaInicialCosecha[];
    observaciones?: string;
}

export interface ParametrosReconstituirCosecha {
    id: string;
    empresaId: string;
    fecha: Date;
    responsableId: string;
    contextoAgronomico: ContextoAgronomicoSnapshot;
    estado: EstadoCosecha;
    lineas: LineaCosecha[];
    pesajes: PesajeCosecha[];
    observaciones?: string;
}

export interface ParametrosRegistrarPesaje {
    id?: string;
    pesoBruto: number;
    pesoTara: number;
    balanza: string;
    momento: MomentoPesaje;
    fecha: Date;
    ticketArchivoId?: string;
    observaciones?: string;
}

export class Cosecha {
    readonly id: string;
    readonly empresaId: string;
    readonly fecha: Date;
    readonly responsableId: string;
    readonly contextoAgronomico: ContextoAgronomicoSnapshot;
    private _estado: EstadoCosecha;
    private readonly _lineas: LineaCosecha[];
    private readonly _pesajes: PesajeCosecha[];
    readonly observaciones?: string;

    private constructor(params: ParametrosReconstituirCosecha) {
        this.id = params.id;
        this.empresaId = params.empresaId;
        this.fecha = params.fecha;
        this.responsableId = params.responsableId;
        this.contextoAgronomico = params.contextoAgronomico;
        this._estado = params.estado;
        this._lineas = [...params.lineas];
        this._pesajes = [...params.pesajes];
        this.observaciones = params.observaciones?.trim();
    }

    static crear(params: ParametrosCrearCosecha): Cosecha {
        if (!params.empresaId || params.empresaId.trim().length === 0) {
            throw new ErrorContextoAgronomicoInvalidoException('La empresa es obligatoria para registrar la cosecha.');
        }

        if (!params.responsableId || params.responsableId.trim().length === 0) {
            throw new ErrorContextoAgronomicoInvalidoException('El responsable es obligatorio para registrar la cosecha.');
        }

        if (!params.lineasIniciales || params.lineasIniciales.length === 0) {
            throw new ErrorLineaCosechaInvalidaException('La cosecha debe contener al menos una línea de producto recolectado.');
        }

        let idx = 1;
        const lineas = params.lineasIniciales.map((l) => {
            const partidaVo = l.partida instanceof PartidaCosecha ? l.partida : new PartidaCosecha(l.partida);
            const lineaId = l.id || `${params.id}-lin-${idx++}`;
            return LineaCosecha.crear({
                id: lineaId,
                cosechaId: params.id,
                productoId: l.productoId,
                partida: partidaVo,
                clasificacion: l.clasificacion || 'ESTANDAR',
                cantidadTotal: l.cantidadTotal,
                unidad: l.unidad,
            });
        });

        return new Cosecha({
            id: params.id,
            empresaId: params.empresaId,
            fecha: params.fecha,
            responsableId: params.responsableId,
            contextoAgronomico: params.contextoAgronomico,
            estado: EstadoCosecha.CONFIRMADA,
            lineas,
            pesajes: [],
            observaciones: params.observaciones,
        });
    }

    static reconstituir(params: ParametrosReconstituirCosecha): Cosecha {
        return new Cosecha(params);
    }

    get estado(): EstadoCosecha {
        return this._estado;
    }

    get lineas(): ReadonlyArray<LineaCosecha> {
        return [...this._lineas];
    }

    get pesajes(): ReadonlyArray<PesajeCosecha> {
        return [...this._pesajes];
    }

    agregarLinea(params: ParametroLineaInicialCosecha): LineaCosecha {
        if (this._estado === EstadoCosecha.CERRADA) {
            throw new ErrorEstadoCosechaInvalidoException('No se pueden agregar líneas a una cosecha cerrada.');
        }

        const partidaVo = params.partida instanceof PartidaCosecha ? params.partida : new PartidaCosecha(params.partida);
        const lineaId = params.id || `${this.id}-lin-${this._lineas.length + 1}`;
        const nuevaLinea = LineaCosecha.crear({
            id: lineaId,
            cosechaId: this.id,
            productoId: params.productoId,
            partida: partidaVo,
            clasificacion: params.clasificacion || 'ESTANDAR',
            cantidadTotal: params.cantidadTotal,
            unidad: params.unidad,
        });

        this._lineas.push(nuevaLinea);
        return nuevaLinea;
    }

    registrarPesaje(params: ParametrosRegistrarPesaje): PesajeCosecha {
        if (this._estado === EstadoCosecha.CERRADA) {
            throw new ErrorEstadoCosechaInvalidoException('No se pueden registrar pesajes en una cosecha cerrada.');
        }

        const pesada = new PesadaBascula(params.pesoBruto, params.pesoTara);
        const pesajeId = params.id || `${this.id}-pes-${this._pesajes.length + 1}`;

        const nuevoPesaje = PesajeCosecha.crear({
            id: pesajeId,
            cosechaId: this.id,
            empresaId: this.empresaId,
            fecha: params.fecha,
            pesada,
            balanza: params.balanza,
            momento: params.momento,
            ticketArchivoId: params.ticketArchivoId,
            observaciones: params.observaciones,
        });

        this._pesajes.push(nuevoPesaje);
        return nuevoPesaje;
    }

    cerrarCosecha(): void {
        if (this._estado === EstadoCosecha.CERRADA) {
            return;
        }
        this._estado = EstadoCosecha.CERRADA;
    }
}
