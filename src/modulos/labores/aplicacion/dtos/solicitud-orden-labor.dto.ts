import { PrioridadOrdenLabor, TipoAsignacionOrden, TipoEvidenciaLabor } from '../../dominio/enumeraciones';

export interface SolicitudAsignacionOrdenDto {
    tipoAsignacion: TipoAsignacionOrden;
    empleadoId?: string | null;
    cuadrillaId?: string | null;
}

export interface SolicitudEvidenciaLaborDto {
    archivoId: string;
    tipo: TipoEvidenciaLabor;
    descripcion?: string | null;
}

export interface SolicitudCrearOrdenLaborDto {
    campaniaId?: string | null;
    tipoLaborId: string;
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    cicloId?: string | null;
    ubicacionOperativa?: string | null;
    inicioPrevisto: string;
    finPrevisto?: string | null;
    superficieEstimadaHectareas?: number | null;
    cantidadEstimada?: number | null;
    unidadMedidaId?: string | null;
    notas?: string | null;
    observacionOrigenId?: string | null;
    prioridad?: PrioridadOrdenLabor | null;
    motivoAjustePrioridad?: string | null;
    asignaciones?: SolicitudAsignacionOrdenDto[];
    evidencias?: SolicitudEvidenciaLaborDto[];
    planificarInmediatamente?: boolean;
}

export interface SolicitudModificarOrdenLaborDto {
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    cicloId?: string | null;
    ubicacionOperativa?: string | null;
    inicioPrevisto?: string;
    finPrevisto?: string | null;
    superficieEstimadaHectareas?: number | null;
    cantidadEstimada?: number | null;
    unidadMedidaId?: string | null;
    notas?: string | null;
    prioridad?: PrioridadOrdenLabor | null;
    motivoAjustePrioridad?: string | null;
    asignaciones?: SolicitudAsignacionOrdenDto[];
    evidencias?: SolicitudEvidenciaLaborDto[];
}

export interface SolicitudCancelarOrdenLaborDto {
    motivoCancelacion: string;
}
