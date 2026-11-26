import { OrdenLabor } from '../../../dominio/entidades/orden-labor.entidad';
import { AsignacionOrden } from '../../../dominio/entidades/asignacion-orden.entidad';
import { EvidenciaLabor } from '../../../dominio/entidades/evidencia-labor.entidad';
import { AlcanceCuantificado } from '../../../dominio/objetos-valor/alcance-cuantificado.vo';
import { MotivoCancelacion } from '../../../dominio/objetos-valor/motivo-cancelacion.vo';
import { EstadoOrdenLabor, PrioridadOrdenLabor, TipoAsignacionOrden, TipoEvidenciaLabor } from '../../../dominio/enumeraciones';
import { OrdenLaborTypeOrmEntity } from '../entidades/orden-labor.typeorm-entity';
import { AsignacionOrdenTypeOrmEntity } from '../entidades/asignacion-orden.typeorm-entity';
import { EvidenciaLaborTypeOrmEntity } from '../entidades/evidencia-labor.typeorm-entity';

export class MapeadorOrdenLaborTypeOrm {
    public static aPersistencia(dominio: OrdenLabor): OrdenLaborTypeOrmEntity {
        const entity = new OrdenLaborTypeOrmEntity();
        entity.id = dominio.id;
        entity.empresaId = dominio.empresaId;
        entity.campaniaId = dominio.campaniaId;
        entity.tipoLaborId = dominio.tipoLaborId;
        entity.chacraId = dominio.chacraId;
        entity.loteId = dominio.loteId;
        entity.implantacionId = dominio.implantacionId;
        entity.cicloId = dominio.cicloId;
        entity.ubicacionOperativa = dominio.ubicacionOperativa;
        entity.inicioPrevisto = dominio.inicioPrevisto;
        entity.finPrevisto = dominio.finPrevisto;
        entity.superficieEstimadaHectareas = dominio.alcanceCuantificado?.superficieEstimadaHectareas ?? null;
        entity.cantidadEstimada = dominio.alcanceCuantificado?.cantidad ?? null;
        entity.unidadMedidaId = dominio.alcanceCuantificado?.unidadId ?? null;
        entity.notas = dominio.notas;
        entity.observacionOrigenId = dominio.observacionOrigenId;
        entity.prioridad = dominio.prioridad;
        entity.motivoAjustePrioridad = dominio.motivoAjustePrioridad;
        entity.estado = dominio.estado;
        entity.motivoCancelacion = dominio.motivoCancelacion?.valor ?? null;
        entity.creadaPorCuentaId = dominio.creadaPorCuentaId;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;

        entity.asignaciones = dominio.asignaciones.map((asig) => {
            const aEntity = new AsignacionOrdenTypeOrmEntity();
            aEntity.id = asig.id;
            aEntity.empresaId = dominio.empresaId;
            aEntity.ordenLaborId = dominio.id;
            aEntity.tipoAsignacion = asig.tipoAsignacion;
            aEntity.empleadoId = asig.empleadoId;
            aEntity.cuadrillaId = asig.cuadrillaId;
            aEntity.creadoEn = asig.creadoEn;
            return aEntity;
        });

        entity.evidencias = dominio.evidencias.map((ev) => {
            const eEntity = new EvidenciaLaborTypeOrmEntity();
            eEntity.id = ev.id;
            eEntity.empresaId = dominio.empresaId;
            eEntity.ordenLaborId = dominio.id;
            eEntity.ejecucionLaborId = ev.ejecucionLaborId;
            eEntity.archivoId = ev.archivoId;
            eEntity.tipo = ev.tipo;
            eEntity.descripcion = ev.descripcion;
            eEntity.incorporadoEn = ev.incorporadoEn;
            return eEntity;
        });

        return entity;
    }

    public static aDominio(entity: OrdenLaborTypeOrmEntity): OrdenLabor {
        const asignaciones = (entity.asignaciones || []).map((a) =>
            AsignacionOrden.reconstituir({
                id: a.id,
                empresaId: a.empresaId,
                ordenLaborId: a.ordenLaborId,
                tipoAsignacion: a.tipoAsignacion as TipoAsignacionOrden,
                empleadoId: a.empleadoId,
                cuadrillaId: a.cuadrillaId,
                creadoEn: a.creadoEn,
            }),
        );

        const evidencias = (entity.evidencias || []).map((e) =>
            EvidenciaLabor.reconstituir({
                id: e.id,
                empresaId: e.empresaId,
                ordenLaborId: e.ordenLaborId,
                ejecucionLaborId: e.ejecucionLaborId,
                archivoId: e.archivoId,
                tipo: e.tipo as TipoEvidenciaLabor,
                descripcion: e.descripcion,
                incorporadoEn: e.incorporadoEn,
            }),
        );

        let alcance: AlcanceCuantificado | null = null;
        if (entity.superficieEstimadaHectareas !== null || entity.cantidadEstimada !== null || entity.unidadMedidaId !== null) {
            alcance = new AlcanceCuantificado({
                superficieEstimadaHectareas:
                    entity.superficieEstimadaHectareas !== null ? Number(entity.superficieEstimadaHectareas) : undefined,
                cantidad: entity.cantidadEstimada !== null ? Number(entity.cantidadEstimada) : undefined,
                unidadId: entity.unidadMedidaId ?? undefined,
            });
        }

        return OrdenLabor.reconstituir({
            id: entity.id,
            empresaId: entity.empresaId,
            campaniaId: entity.campaniaId,
            tipoLaborId: entity.tipoLaborId,
            chacraId: entity.chacraId,
            loteId: entity.loteId,
            implantacionId: entity.implantacionId,
            cicloId: entity.cicloId,
            ubicacionOperativa: entity.ubicacionOperativa,
            inicioPrevisto: entity.inicioPrevisto,
            finPrevisto: entity.finPrevisto,
            alcanceCuantificado: alcance,
            notas: entity.notas,
            observacionOrigenId: entity.observacionOrigenId,
            prioridad: entity.prioridad as PrioridadOrdenLabor | null,
            motivoAjustePrioridad: entity.motivoAjustePrioridad,
            estado: entity.estado as EstadoOrdenLabor,
            motivoCancelacion: entity.motivoCancelacion ? new MotivoCancelacion(entity.motivoCancelacion) : null,
            creadaPorCuentaId: entity.creadaPorCuentaId,
            asignaciones,
            evidencias,
            version: entity.version,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        });
    }
}
