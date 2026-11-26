import { EstadoCosecha } from '../../dominio/enumeraciones/estado-cosecha.enum';
import { MomentoPesaje } from '../../dominio/enumeraciones/momento-pesaje.enum';

export interface LineaCosechaLectura {
    id: string;
    cosechaId: string;
    productoId: string;
    partida: string;
    clasificacion: string;
    cantidadTotal: number;
    cantidadDisponible: number;
    cantidadAlmacenada: number;
    cantidadDespachada: number;
    unidadId: string;
    unidadCodigo: string;
    unidadSimbolo: string;
}

export interface PesajeCosechaLectura {
    id: string;
    cosechaId: string;
    empresaId: string;
    fecha: Date;
    pesoBruto: number;
    pesoTara: number;
    pesoNeto: number;
    balanza: string;
    momento: MomentoPesaje;
    ticketArchivoId?: string;
    observaciones?: string;
}

export interface CosechaDetalleLectura {
    id: string;
    empresaId: string;
    fecha: Date;
    responsableId: string;
    chacraId: string;
    loteId: string;
    implantacionId: string;
    cicloProductivoId: string;
    laborId?: string;
    estado: EstadoCosecha;
    observaciones?: string;
    lineas: LineaCosechaLectura[];
    pesajes: PesajeCosechaLectura[];
}

export interface CosechaResumenLectura {
    id: string;
    empresaId: string;
    fecha: Date;
    responsableId: string;
    chacraId: string;
    loteId: string;
    implantacionId: string;
    cicloProductivoId: string;
    estado: EstadoCosecha;
    cantidadTotalLineas: number;
    cantidadDisponibleTotal: number;
}

export interface ResultadoPaginadoCosechas {
    elementos: CosechaResumenLectura[];
    total: number;
    limite: number;
    desplazamiento: number;
}
