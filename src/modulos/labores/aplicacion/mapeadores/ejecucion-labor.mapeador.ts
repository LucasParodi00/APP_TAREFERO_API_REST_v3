import { EjecucionLabor } from '../../dominio/entidades/ejecucion-labor.entidad';
import { RespuestaEjecucionLaborDto } from '../dtos/respuesta-ejecucion-labor.dto';

export class MapeadorEjecucionLabor {
    static aDto(ejecucion: EjecucionLabor): RespuestaEjecucionLaborDto {
        const vActual = ejecucion.versionActual;

        return {
            id: ejecucion.id,
            empresaId: ejecucion.empresaId,
            campaniaId: ejecucion.campaniaId,
            ordenLaborId: ejecucion.ordenLaborId,
            tipoLaborId: ejecucion.tipoLaborId,
            chacraId: vActual.chacraId,
            loteId: vActual.loteId,
            implantacionId: vActual.implantacionId,
            cicloId: vActual.cicloId,
            ubicacionOperativa: vActual.ubicacionOperativa,
            estado: ejecucion.estado,
            motivoCancelacion: ejecucion.motivoCancelacion?.valor ?? null,
            versionActiva: {
                id: vActual.id,
                numeroVersion: vActual.numero,
                esVigente: true,
                notas: vActual.notas,
                creadoEn: vActual.creadoEn.toISOString(),
                participaciones: vActual.participaciones.map((p) => ({
                    id: p.id,
                    empleadoId: p.empleadoId,
                    cantidad: p.cantidadIndividual?.cantidad ?? null,
                    unidadId: p.cantidadIndividual?.unidadId ?? null,
                    porcentajeOperativo: p.porcentajeOperativo?.valor ?? null,
                    intervalos: p.intervalos.map((i) => ({
                        id: i.id,
                        inicio: i.inicio.toISOString(),
                        fin: i.fin ? i.fin.toISOString() : null,
                    })),
                })),
                consumos: vActual.consumos.map((c) => ({
                    id: c.id,
                    articuloId: c.articuloId,
                    almacenId: c.almacenId,
                    partidaId: c.partidaId,
                    cantidad: c.cantidad,
                    unidadId: c.unidadId,
                    estado: c.estado,
                    motivoRechazo: c.motivoRechazo,
                })),
            },
            eventos: ejecucion.eventos.map((e) => ({
                id: e.id,
                tipoEvento: e.tipoEvento,
                actorId: e.cuentaId,
                motivo: e.motivo,
                registradoEn: e.ocurridoEn.toISOString(),
            })),
            version: ejecucion.version,
            creadoPorId: ejecucion.creadaPorCuentaId,
            creadoEn: ejecucion.creadoEn.toISOString(),
            actualizadoEn: ejecucion.actualizadoEn.toISOString(),
        };
    }

    static aRespuesta(ejecucion: EjecucionLabor): RespuestaEjecucionLaborDto {
        return this.aDto(ejecucion);
    }
}
