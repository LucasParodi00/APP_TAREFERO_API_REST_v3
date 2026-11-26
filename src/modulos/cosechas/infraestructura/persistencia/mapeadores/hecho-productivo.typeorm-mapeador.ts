import { HechoProductivo } from '../../../dominio/agregados/hecho-productivo';
import { VersionHechoProductivo } from '../../../dominio/entidades/version-hecho-productivo';
import { EventoHechoProductivo } from '../../../dominio/entidades/evento-hecho-productivo';
import { CantidadProductiva } from '../../../dominio/objetos-valor/cantidad-productiva.vo';
import { UnidadMedidaSnapshot } from '../../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { MotivoModificacion } from '../../../dominio/objetos-valor/motivo-modificacion.vo';
import { EstadoConfirmacionHecho } from '../../../dominio/enumeraciones/estado-confirmacion-hecho.enum';
import { TipoEventoHecho } from '../../../dominio/enumeraciones/tipo-evento-hecho.enum';
import { HechoProductivoTypeOrmEntity } from '../entidades/hecho-productivo.typeorm-entity';
import { VersionHechoProductivoTypeOrmEntity } from '../entidades/version-hecho-productivo.typeorm-entity';
import { EventoHechoProductivoTypeOrmEntity } from '../entidades/evento-hecho-productivo.typeorm-entity';

export class HechoProductivoTypeOrmMapeador {
    public static aDominio(orm: HechoProductivoTypeOrmEntity): HechoProductivo {
        const versiones = (orm.versiones || []).map((v) => {
            return new VersionHechoProductivo({
                id: v.id,
                numero: v.numero,
                cantidad: new CantidadProductiva(Number(v.cantidad)),
                unidad: new UnidadMedidaSnapshot(v.unidadId, v.unidadCodigo, v.unidadSimbolo, v.unidadMagnitud),
                estadoConfirmacion: v.estadoConfirmacion as EstadoConfirmacionHecho,
                creadoEn: v.creadoEn,
            });
        });

        const eventos = (orm.eventos || []).map((e) => {
            return new EventoHechoProductivo({
                id: e.id,
                hechoProductivoId: e.hechoProductivoId,
                versionAfectadaId: e.versionAfectadaId,
                versionSustitutaId: e.versionSustitutaId,
                tipo: e.tipo as TipoEventoHecho,
                actorCuentaId: e.actorCuentaId,
                fecha: e.fecha,
                motivo: new MotivoModificacion(e.motivo),
            });
        });

        return HechoProductivo.reconstituir({
            id: orm.id,
            empresaId: orm.empresaId,
            origenCosechaProduccionId: orm.origenCosechaProduccionId,
            empleadoId: orm.empleadoId,
            versiones,
            eventos,
            creadoEn: orm.creadoEn,
            actualizadoEn: orm.actualizadoEn,
        });
    }

    public static aOrm(dominio: HechoProductivo): HechoProductivoTypeOrmEntity {
        const orm = new HechoProductivoTypeOrmEntity();
        orm.id = dominio.id;
        orm.empresaId = dominio.empresaId;
        orm.origenCosechaProduccionId = dominio.origenCosechaProduccionId;
        orm.empleadoId = dominio.empleadoId;
        orm.creadoEn = dominio.creadoEn;
        orm.actualizadoEn = dominio.actualizadoEn;

        orm.versiones = dominio.versiones.map((v) => {
            const vOrm = new VersionHechoProductivoTypeOrmEntity();
            vOrm.id = v.id;
            vOrm.empresaId = dominio.empresaId;
            vOrm.hechoProductivoId = dominio.id;
            vOrm.numero = v.numero;
            vOrm.cantidad = v.cantidad.valor.toFixed(4);
            vOrm.unidadId = v.unidad.unidadId;
            vOrm.unidadCodigo = v.unidad.codigo;
            vOrm.unidadSimbolo = v.unidad.simbolo;
            vOrm.unidadMagnitud = v.unidad.magnitud;
            vOrm.estadoConfirmacion = v.estadoConfirmacion;
            vOrm.creadoEn = v.creadoEn;
            return vOrm;
        });

        orm.eventos = dominio.eventos.map((e) => {
            const eOrm = new EventoHechoProductivoTypeOrmEntity();
            eOrm.id = e.id;
            eOrm.empresaId = dominio.empresaId;
            eOrm.hechoProductivoId = dominio.id;
            eOrm.versionAfectadaId = e.versionAfectadaId;
            eOrm.versionSustitutaId = e.versionSustitutaId;
            eOrm.tipo = e.tipo;
            eOrm.actorCuentaId = e.actorCuentaId;
            eOrm.fecha = e.fecha;
            eOrm.motivo = e.motivo.valor;
            return eOrm;
        });

        return orm;
    }
}
