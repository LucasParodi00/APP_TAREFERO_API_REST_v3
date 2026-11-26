import { HechoProductivo } from '../../dominio/agregados/hecho-productivo';
import {
    HechoProductivoDetalleLectura,
    HechoProductivoResumenLectura,
} from '../modelos-lectura/hecho-productivo.modelos-lectura';

export class HechoProductivoMapeador {
    public static aDetalleLectura(hecho: HechoProductivo): HechoProductivoDetalleLectura {
        return {
            id: hecho.id,
            empresaId: hecho.empresaId,
            origenCosechaProduccionId: hecho.origenCosechaProduccionId,
            empleadoId: hecho.empleadoId,
            versionVigente: {
                id: hecho.versionVigente.id,
                numero: hecho.versionVigente.numero,
                cantidad: hecho.versionVigente.cantidad.valor,
                unidadId: hecho.versionVigente.unidad.unidadId,
                unidadCodigo: hecho.versionVigente.unidad.codigo,
                unidadSimbolo: hecho.versionVigente.unidad.simbolo,
                unidadMagnitud: hecho.versionVigente.unidad.magnitud,
                estadoConfirmacion: hecho.versionVigente.estadoConfirmacion,
                creadoEn: hecho.versionVigente.creadoEn,
            },
            versiones: hecho.versiones.map((v) => ({
                id: v.id,
                numero: v.numero,
                cantidad: v.cantidad.valor,
                unidadId: v.unidad.unidadId,
                unidadCodigo: v.unidad.codigo,
                unidadSimbolo: v.unidad.simbolo,
                unidadMagnitud: v.unidad.magnitud,
                estadoConfirmacion: v.estadoConfirmacion,
                creadoEn: v.creadoEn,
            })),
            eventos: hecho.eventos.map((e) => ({
                id: e.id,
                hechoProductivoId: e.hechoProductivoId,
                versionAfectadaId: e.versionAfectadaId,
                versionSustitutaId: e.versionSustitutaId,
                tipo: e.tipo,
                actorCuentaId: e.actorCuentaId,
                fecha: e.fecha,
                motivo: e.motivo.valor,
            })),
            creadoEn: hecho.creadoEn,
            actualizadoEn: hecho.actualizadoEn,
        };
    }

    public static aResumenLectura(hecho: HechoProductivo): HechoProductivoResumenLectura {
        return {
            id: hecho.id,
            empresaId: hecho.empresaId,
            origenCosechaProduccionId: hecho.origenCosechaProduccionId,
            empleadoId: hecho.empleadoId,
            numeroVersionVigente: hecho.versionVigente.numero,
            cantidadVigente: hecho.versionVigente.cantidad.valor,
            unidadCodigo: hecho.versionVigente.unidad.codigo,
            unidadSimbolo: hecho.versionVigente.unidad.simbolo,
            estadoConfirmacion: hecho.versionVigente.estadoConfirmacion,
            creadoEn: hecho.creadoEn,
        };
    }
}
