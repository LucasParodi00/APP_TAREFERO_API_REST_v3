import { TipoEvidenciaLabor } from '../../dominio/enumeraciones';

export interface SolicitudIntervaloParticipacionDto {
    inicio: string;
    fin?: string | null;
}

export interface SolicitudItemParticipacionDto {
    empleadoId: string;
    cuadrillaId?: string | null;
    porcentajeOperativo?: number | null;
    cantidadIndividual?: number | null;
    unidadMedidaId?: string | null;
    intervalos: SolicitudIntervaloParticipacionDto[];
}

export interface SolicitudRegistrarParticipacionDto {
    participaciones: SolicitudItemParticipacionDto[];
}

export interface SolicitudItemConsumoDto {
    articuloId: string;
    almacenId: string;
    partidaId?: string | null;
    cantidad: number;
    unidadId: string;
}

export interface SolicitudItemEvidenciaEjecucionDto {
    archivoId: string;
    tipo: TipoEvidenciaLabor;
    descripcion?: string | null;
}

export interface SolicitudDeclararConsumosDto {
    consumos: SolicitudItemConsumoDto[];
    evidencias?: SolicitudItemEvidenciaEjecucionDto[];
}

export interface SolicitudCrearEjecucionLaborDto {
    ordenLaborId?: string | null;
    tipoLaborId?: string | null;
    campaniaId?: string | null;
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    cicloId?: string | null;
    ubicacionOperativa?: string | null;
    inicioReal: string;
    superficieReal?: number | null;
    unidadSuperficieId?: string | null;
    cantidadReal?: number | null;
    unidadCantidadId?: string | null;
    notas?: string | null;
    cosechaId?: string | null;
    participaciones?: SolicitudItemParticipacionDto[];
    consumos?: SolicitudItemConsumoDto[];
    evidencias?: SolicitudItemEvidenciaEjecucionDto[];
}

export interface SolicitudPausarEjecucionDto {
    motivo?: string | null;
}

export interface SolicitudFinalizarEjecucionDto {
    finReal?: string | null;
}

export interface SolicitudCancelarEjecucionDto {
    motivoCancelacion: string;
}

export type SolicitudConfirmarEjecucionDto = Record<string, unknown>;

export interface SolicitudPrepararCorreccionDto {
    motivo: string;
}

export interface SolicitudModificarVersionDto {
    notas?: string | null;
    superficieReal?: number | null;
    unidadSuperficieId?: string | null;
    cantidadReal?: number | null;
    unidadCantidadId?: string | null;
    participaciones?: SolicitudItemParticipacionDto[];
    consumos?: SolicitudItemConsumoDto[];
}

export type SolicitudConfirmarCorreccionDto = Record<string, unknown>;

export interface SolicitudAnularEjecucionDto {
    motivoAnulacion: string;
}
