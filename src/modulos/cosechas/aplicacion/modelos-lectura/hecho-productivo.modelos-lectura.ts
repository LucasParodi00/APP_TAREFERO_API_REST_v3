import { EstadoConfirmacionHecho } from '../../dominio/enumeraciones/estado-confirmacion-hecho.enum';
import { TipoEventoHecho } from '../../dominio/enumeraciones/tipo-evento-hecho.enum';

export interface VersionHechoLectura {
    id: string;
    numero: number;
    cantidad: number;
    unidadId: string;
    unidadCodigo: string;
    unidadSimbolo: string;
    unidadMagnitud: string;
    estadoConfirmacion: EstadoConfirmacionHecho;
    creadoEn: Date;
}

export interface EventoHechoLectura {
    id: string;
    hechoProductivoId: string;
    versionAfectadaId: string;
    versionSustitutaId: string | null;
    tipo: TipoEventoHecho;
    actorCuentaId: string;
    fecha: Date;
    motivo: string;
}

export interface HechoProductivoDetalleLectura {
    id: string;
    empresaId: string;
    origenCosechaProduccionId: string;
    empleadoId: string;
    versionVigente: VersionHechoLectura;
    versiones: VersionHechoLectura[];
    eventos: EventoHechoLectura[];
    creadoEn: Date;
    actualizadoEn: Date;
}

export interface HechoProductivoResumenLectura {
    id: string;
    empresaId: string;
    origenCosechaProduccionId: string;
    empleadoId: string;
    numeroVersionVigente: number;
    cantidadVigente: number;
    unidadCodigo: string;
    unidadSimbolo: string;
    estadoConfirmacion: EstadoConfirmacionHecho;
    creadoEn: Date;
}

export interface ResultadoPaginadoHechos {
    elementos: HechoProductivoResumenLectura[];
    total: number;
    limite: number;
    desplazamiento: number;
}

export interface HechoConfirmadoLiquidacionLectura {
    hechoProductivoId: string;
    versionId: string;
    origenCosechaProduccionId: string;
    empleadoId: string;
    cantidad: number;
    unidadCodigo: string;
    unidadSimbolo: string;
    unidadMagnitud: string;
    numeroVersion: number;
    confirmadoEn: Date;
}
