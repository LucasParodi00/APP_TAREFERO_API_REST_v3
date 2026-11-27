import { EjecucionLabor } from '../../../dominio/entidades/ejecucion-labor.entidad';
import { VersionEjecucion } from '../../../dominio/entidades/version-ejecucion.entidad';
import { ParticipacionLabor } from '../../../dominio/entidades/participacion-labor.entidad';
import { IntervaloParticipacion } from '../../../dominio/entidades/intervalo-participacion.entidad';
import { IntervaloTiempo } from '../../../dominio/objetos-valor/intervalo-tiempo.vo';
import { PorcentajeOperativo } from '../../../dominio/objetos-valor/porcentaje-operativo.vo';
import { CantidadIndividual } from '../../../dominio/objetos-valor/cantidad-individual.vo';
import { ConsumoLabor } from '../../../dominio/entidades/consumo-labor.entidad';
import { EventoEjecucion } from '../../../dominio/entidades/evento-ejecucion.entidad';
import { EvidenciaLabor } from '../../../dominio/entidades/evidencia-labor.entidad';
import { MotivoCancelacion } from '../../../dominio/objetos-valor/motivo-cancelacion.vo';
import { MotivoAnulacion } from '../../../dominio/objetos-valor/motivo-anulacion.vo';
import {
    EstadoEjecucionLabor,
    EstadoVersionEjecucion,
    EstadoConsumoLabor,
    TipoEventoEjecucion,
    TipoEvidenciaLabor,
} from '../../../dominio/enumeraciones';
import { EjecucionLaborTypeOrmEntity } from '../entidades/ejecucion-labor.typeorm-entity';
import { VersionEjecucionTypeOrmEntity } from '../entidades/version-ejecucion.typeorm-entity';
import { ParticipacionLaborTypeOrmEntity } from '../entidades/participacion-labor.typeorm-entity';
import { IntervaloParticipacionTypeOrmEntity } from '../entidades/intervalo-participacion.typeorm-entity';
import { ConsumoLaborTypeOrmEntity } from '../entidades/consumo-labor.typeorm-entity';
import { EventoEjecucionTypeOrmEntity } from '../entidades/evento-ejecucion.typeorm-entity';
import { EvidenciaLaborTypeOrmEntity } from '../entidades/evidencia-labor.typeorm-entity';

export class MapeadorEjecucionLaborTypeOrm {
    public static aPersistencia(dominio: EjecucionLabor): EjecucionLaborTypeOrmEntity {
        const entity = new EjecucionLaborTypeOrmEntity();
        entity.id = dominio.id;
        entity.empresaId = dominio.empresaId;
        entity.campaniaId = dominio.campaniaId;
        entity.tipoLaborId = dominio.tipoLaborId;
        entity.ordenLaborId = dominio.ordenLaborId;
        entity.estado = dominio.estado;
        entity.versionActualNumero = dominio.versionActualNumero;
        entity.creadaPorCuentaId = dominio.creadaPorCuentaId;
        entity.motivoCancelacion = dominio.motivoCancelacion?.valor ?? null;
        entity.motivoAnulacion = dominio.motivoAnulacion?.valor ?? null;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;

        entity.versiones = (dominio.versiones ?? []).map((v) => {
            const vEntity = new VersionEjecucionTypeOrmEntity();
            vEntity.id = v.id;
            vEntity.empresaId = v.empresaId;
            vEntity.ejecucionLaborId = dominio.id;
            vEntity.numero = v.numero;
            vEntity.versionAnteriorId = v.versionAnteriorId;
            vEntity.estadoVersion = v.estadoVersion;
            vEntity.chacraId = v.chacraId;
            vEntity.loteId = v.loteId;
            vEntity.implantacionId = v.implantacionId;
            vEntity.cicloId = v.cicloId;
            vEntity.ubicacionOperativa = v.ubicacionOperativa;
            vEntity.inicioReal = v.inicioReal;
            vEntity.finReal = v.finReal;
            vEntity.superficieReal = v.superficieReal;
            vEntity.unidadSuperficieId = v.unidadSuperficieId;
            vEntity.cantidadReal = v.cantidadReal;
            vEntity.unidadCantidadId = v.unidadCantidadId;
            vEntity.notas = v.notas;
            vEntity.cosechaId = v.cosechaId;
            vEntity.motivoCambio = v.motivoCambio;
            vEntity.confirmadaEn = v.confirmadaEn;
            vEntity.confirmadaPorCuentaId = v.confirmadaPorCuentaId;
            vEntity.creadoEn = v.creadoEn;

            vEntity.participaciones = (v.participaciones ?? []).map((p) => {
                const pEntity = new ParticipacionLaborTypeOrmEntity();
                pEntity.id = p.id;
                pEntity.empresaId = p.empresaId;
                pEntity.versionEjecucionId = v.id;
                pEntity.empleadoId = p.empleadoId;
                pEntity.cuadrillaId = p.cuadrillaId;
                pEntity.porcentajeOperativo = p.porcentajeOperativo?.valor ?? null;
                pEntity.cantidadIndividual = p.cantidadIndividual?.cantidad ?? null;
                pEntity.unidadMedidaId = p.cantidadIndividual?.unidadId ?? null;

                pEntity.intervalos = (p.intervalos ?? []).map((i) => {
                    const iEntity = new IntervaloParticipacionTypeOrmEntity();
                    iEntity.id = i.id;
                    iEntity.participacionId = p.id;
                    iEntity.inicio = i.inicio;
                    iEntity.fin = i.fin;
                    return iEntity;
                });

                return pEntity;
            });

            vEntity.consumos = (v.consumos ?? []).map((c) => {
                const cEntity = new ConsumoLaborTypeOrmEntity();
                cEntity.id = c.id;
                cEntity.empresaId = c.empresaId;
                cEntity.versionEjecucionId = v.id;
                cEntity.articuloId = c.articuloId;
                cEntity.almacenId = c.almacenId;
                cEntity.partidaId = c.partidaId;
                cEntity.cantidad = c.cantidad;
                cEntity.unidadId = c.unidadId;
                cEntity.estado = c.estado;
                cEntity.motivoRechazo = c.motivoRechazo;
                cEntity.creadoEn = c.declaradoEn;
                return cEntity;
            });

            return vEntity;
        });

        entity.eventos = (dominio.eventos ?? []).map((e) => {
            const eEntity = new EventoEjecucionTypeOrmEntity();
            eEntity.id = e.id;
            eEntity.empresaId = e.empresaId;
            eEntity.ejecucionLaborId = dominio.id;
            eEntity.tipoEvento = e.tipoEvento;
            eEntity.cuentaId = e.cuentaId;
            eEntity.ocurridoEn = e.ocurridoEn;
            eEntity.motivo = e.motivo;
            return eEntity;
        });

        entity.evidencias = (dominio.evidencias ?? []).map((ev) => {
            const evEntity = new EvidenciaLaborTypeOrmEntity();
            evEntity.id = ev.id;
            evEntity.empresaId = dominio.empresaId;
            evEntity.ordenLaborId = null;
            evEntity.ejecucionLaborId = dominio.id;
            evEntity.archivoId = ev.archivoId;
            evEntity.tipo = ev.tipo;
            evEntity.descripcion = ev.descripcion;
            evEntity.incorporadoEn = ev.incorporadoEn;
            return evEntity;
        });

        return entity;
    }

    public static aDominio(entity: EjecucionLaborTypeOrmEntity): EjecucionLabor {
        const versiones = (entity.versiones ?? []).map((v) => {
            const participaciones = (v.participaciones ?? []).map((p) => {
                const intervalos = (p.intervalos ?? []).map(
                    (i) =>
                        new IntervaloParticipacion({
                            id: i.id,
                            participacionId: p.id,
                            intervalo: new IntervaloTiempo(new Date(i.inicio), i.fin ? new Date(i.fin) : null),
                        }),
                );

                return ParticipacionLabor.reconstituir({
                    id: p.id,
                    empresaId: p.empresaId,
                    versionEjecucionId: v.id,
                    empleadoId: p.empleadoId,
                    cuadrillaId: p.cuadrillaId,
                    porcentajeOperativo:
                        p.porcentajeOperativo !== null && p.porcentajeOperativo !== undefined
                            ? new PorcentajeOperativo(Number(p.porcentajeOperativo))
                            : null,
                    cantidadIndividual:
                        p.cantidadIndividual !== null && p.cantidadIndividual !== undefined && p.unidadMedidaId
                            ? new CantidadIndividual(Number(p.cantidadIndividual), p.unidadMedidaId)
                            : null,
                    intervalos,
                });
            });

            const consumos = (v.consumos ?? []).map((c) =>
                ConsumoLabor.reconstituir({
                    id: c.id,
                    empresaId: c.empresaId,
                    versionEjecucionId: v.id,
                    articuloId: c.articuloId,
                    almacenId: c.almacenId,
                    partidaId: c.partidaId,
                    cantidad: Number(c.cantidad),
                    unidadId: c.unidadId,
                    estado: c.estado as EstadoConsumoLabor,
                    movimientoInventarioId: null,
                    motivoRechazo: c.motivoRechazo,
                    declaradoEn: new Date(c.creadoEn),
                }),
            );

            return VersionEjecucion.reconstituir({
                id: v.id,
                empresaId: v.empresaId,
                ejecucionLaborId: entity.id,
                numero: v.numero,
                versionAnteriorId: v.versionAnteriorId,
                estadoVersion: v.estadoVersion as EstadoVersionEjecucion,
                chacraId: v.chacraId,
                loteId: v.loteId,
                implantacionId: v.implantacionId,
                cicloId: v.cicloId,
                ubicacionOperativa: v.ubicacionOperativa,
                inicioReal: new Date(v.inicioReal),
                finReal: v.finReal ? new Date(v.finReal) : null,
                superficieReal: v.superficieReal !== null ? Number(v.superficieReal) : null,
                unidadSuperficieId: v.unidadSuperficieId,
                cantidadReal: v.cantidadReal !== null ? Number(v.cantidadReal) : null,
                unidadCantidadId: v.unidadCantidadId,
                notas: v.notas,
                cosechaId: v.cosechaId,
                motivoCambio: v.motivoCambio,
                confirmadaEn: v.confirmadaEn ? new Date(v.confirmadaEn) : null,
                confirmadaPorCuentaId: v.confirmadaPorCuentaId,
                participaciones,
                consumos,
                creadoEn: new Date(v.creadoEn),
            });
        });

        const eventos = (entity.eventos ?? []).map((e) =>
            EventoEjecucion.reconstituir({
                id: e.id,
                empresaId: e.empresaId,
                ejecucionLaborId: entity.id,
                tipoEvento: e.tipoEvento as TipoEventoEjecucion,
                cuentaId: e.cuentaId,
                ocurridoEn: new Date(e.ocurridoEn),
                motivo: e.motivo,
            }),
        );

        const evidencias = (entity.evidencias ?? []).map((ev) =>
            EvidenciaLabor.reconstituir({
                id: ev.id,
                empresaId: ev.empresaId,
                ordenLaborId: ev.ordenLaborId,
                ejecucionLaborId: ev.ejecucionLaborId,
                archivoId: ev.archivoId,
                tipo: ev.tipo as TipoEvidenciaLabor,
                descripcion: ev.descripcion,
                incorporadoEn: new Date(ev.incorporadoEn),
            }),
        );

        return EjecucionLabor.reconstituir({
            id: entity.id,
            empresaId: entity.empresaId,
            campaniaId: entity.campaniaId,
            tipoLaborId: entity.tipoLaborId,
            ordenLaborId: entity.ordenLaborId,
            estado: entity.estado as EstadoEjecucionLabor,
            versionActualNumero: entity.versionActualNumero,
            versiones,
            eventos,
            evidencias,
            creadaPorCuentaId: entity.creadaPorCuentaId,
            motivoCancelacion: entity.motivoCancelacion ? new MotivoCancelacion(entity.motivoCancelacion) : null,
            motivoAnulacion: entity.motivoAnulacion ? new MotivoAnulacion(entity.motivoAnulacion) : null,
            version: entity.version,
            creadoEn: new Date(entity.creadoEn),
            actualizadoEn: new Date(entity.actualizadoEn),
        });
    }
}
