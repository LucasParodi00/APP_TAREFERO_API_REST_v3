import {
    EstadoEjecucionLabor,
    TipoEventoEjecucion,
    EstadoConsumoLabor,
    EstadoVersionEjecucion,
} from '../../dominio/enumeraciones';

export interface RespuestaIntervaloParticipacionDto {
    id: string;
    inicio: string;
    fin: string | null;
}

export interface RespuestaParticipacionLaborDto {
    id: string;
    empleadoId: string;
    cantidad: number | null;
    unidadId: string | null;
    porcentajeOperativo: number | null;
    intervalos: RespuestaIntervaloParticipacionDto[];
}

export interface RespuestaConsumoLaborDto {
    id: string;
    articuloId: string;
    almacenId: string;
    partidaId: string | null;
    cantidad: number;
    unidadId: string;
    estado: EstadoConsumoLabor;
    motivoRechazo: string | null;
}

export interface RespuestaVersionEjecucionDto {
    id: string;
    numeroVersion: number;
    estado: EstadoVersionEjecucion;
    esVigente: boolean;
    motivoCorreccion: string | null;
    participaciones: RespuestaParticipacionLaborDto[];
    consumos: RespuestaConsumoLaborDto[];
    notas: string | null;
    creadoEn: string;
}

export interface RespuestaEventoEjecucionDto {
    id: string;
    tipoEvento: TipoEventoEjecucion;
    actorId: string;
    motivo: string | null;
    registradoEn: string;
}

export interface RespuestaEjecucionLaborDto {
    id: string;
    empresaId: string;
    campaniaId: string;
    ordenLaborId: string | null;
    tipoLaborId: string;
    chacraId: string | null;
    loteId: string | null;
    implantacionId: string | null;
    cicloId: string | null;
    ubicacionOperativa: string | null;
    estado: EstadoEjecucionLabor;
    motivoCancelacion: string | null;
    motivoAnulacion: string | null;
    versionActiva: RespuestaVersionEjecucionDto;
    versionEnPreparacion?: RespuestaVersionEjecucionDto | null;
    versiones?: RespuestaVersionEjecucionDto[];
    eventos: RespuestaEventoEjecucionDto[];
    version: number;
    creadoPorId: string;
    creadoEn: string;
    actualizadoEn: string;
}
