import { OrdenLabor } from '../../dominio/entidades/orden-labor.entidad';
import { RespuestaOrdenLaborDto } from '../dtos/respuesta-orden-labor.dto';

export class MapeadorOrdenLabor {
    static aDto(orden: OrdenLabor): RespuestaOrdenLaborDto {
        const alcance = orden.alcanceCuantificado;

        return {
            id: orden.id,
            empresaId: orden.empresaId,
            campaniaId: orden.campaniaId,
            tipoLaborId: orden.tipoLaborId,
            chacraId: orden.chacraId,
            loteId: orden.loteId,
            implantacionId: orden.implantacionId,
            cicloId: orden.cicloId,
            ubicacionOperativa: orden.ubicacionOperativa,
            inicioPrevisto: orden.inicioPrevisto.toISOString(),
            finPrevisto: orden.finPrevisto ? orden.finPrevisto.toISOString() : null,
            superficieEstimadaHectareas: alcance?.superficieEstimadaHectareas ?? null,
            cantidadEstimada: alcance?.cantidad ?? null,
            unidadMedidaId: alcance?.unidadId ?? null,
            notas: orden.notas,
            observacionOrigenId: orden.observacionOrigenId,
            prioridad: orden.prioridad,
            motivoAjustePrioridad: orden.motivoAjustePrioridad,
            estado: orden.estado,
            motivoCancelacion: orden.motivoCancelacion?.valor ?? null,
            creadaPorCuentaId: orden.creadaPorCuentaId,
            asignaciones: orden.asignaciones.map((asig) => ({
                id: asig.id,
                tipoAsignacion: asig.tipoAsignacion,
                empleadoId: asig.empleadoId,
                cuadrillaId: asig.cuadrillaId,
            })),
            evidencias: orden.evidencias.map((ev) => ({
                id: ev.id,
                archivoId: ev.archivoId,
                tipo: ev.tipo,
                descripcion: ev.descripcion,
                incorporadoEn: ev.incorporadoEn.toISOString(),
            })),
            version: orden.version,
            creadoEn: orden.creadoEn.toISOString(),
            actualizadoEn: orden.actualizadoEn.toISOString(),
        };
    }
}
