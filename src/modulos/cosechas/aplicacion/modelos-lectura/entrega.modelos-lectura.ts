import { EstadoEntrega } from '../../dominio/enumeraciones/estado-entrega.enum';

export interface LineaEntregaLectura {
    id: string;
    entregaId: string;
    lineaCosechaId: string;
    cosechaId: string;
    productoId: string;
    partida: string;
    cantidadDespachada: number;
    unidadId: string;
    unidadCodigo: string;
    unidadSimbolo: string;
}

export interface RecepcionConciliacionLectura {
    id: string;
    entregaId: string;
    fechaRecepcion: Date;
    cantidadAceptada: number;
    cantidadDiferencia: number;
    motivoDiferencia?: string;
    ticketDestinoArchivoId?: string;
}

export interface EntregaDetalleLectura {
    id: string;
    empresaId: string;
    numeroRemito: string;
    destinoTerceroId: string;
    fechaSalida: Date;
    choferNombre?: string;
    vehiculoPatente?: string;
    transportistaTerceroId?: string;
    estado: EstadoEntrega;
    totalDespachado: number;
    lineas: LineaEntregaLectura[];
    recepcion?: RecepcionConciliacionLectura;
}

export interface EntregaResumenLectura {
    id: string;
    empresaId: string;
    numeroRemito: string;
    destinoTerceroId: string;
    fechaSalida: Date;
    estado: EstadoEntrega;
    totalDespachado: number;
    cantidadLineas: number;
}

export interface ResultadoPaginadoEntregas {
    elementos: EntregaResumenLectura[];
    total: number;
    limite: number;
    desplazamiento: number;
}
