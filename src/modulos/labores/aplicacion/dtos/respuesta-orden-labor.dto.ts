import { EstadoOrdenLabor, PrioridadOrdenLabor, TipoAsignacionOrden, TipoEvidenciaLabor } from '../../dominio/enumeraciones';

export interface RespuestaAsignacionOrdenDto {
    id: string;
    tipoAsignacion: TipoAsignacionOrden;
    empleadoId: string | null;
    cuadrillaId: string | null;
}

export interface RespuestaEvidenciaLaborDto {
    id: string;
    archivoId: string;
    tipo: TipoEvidenciaLabor;
    descripcion: string | null;
    incorporadoEn: string;
}

export interface RespuestaOrdenLaborDto {
    id: string;
    empresaId: string;
    campaniaId: string;
    tipoLaborId: string;
    chacraId: string | null;
    loteId: string | null;
    implantacionId: string | null;
    cicloId: string | null;
    ubicacionOperativa: string | null;
    inicioPrevisto: string;
    finPrevisto: string | null;
    superficieEstimadaHectareas: number | null;
    cantidadEstimada: number | null;
    unidadMedidaId: string | null;
    notas: string | null;
    observacionOrigenId: string | null;
    prioridad: PrioridadOrdenLabor | null;
    motivoAjustePrioridad: string | null;
    estado: EstadoOrdenLabor;
    motivoCancelacion: string | null;
    creadaPorCuentaId: string;
    asignaciones: RespuestaAsignacionOrdenDto[];
    evidencias: RespuestaEvidenciaLaborDto[];
    version: number;
    creadoEn: string;
    actualizadoEn: string;
}
