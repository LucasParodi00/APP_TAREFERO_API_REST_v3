import { IdentificadorUuid, FechaCivil, FechaHoraUtc } from '../../../../comun/dominio';
import { TipoIndisponibilidad } from '../../dominio/enumeraciones';
import { MensajeOperativo, MotivoAnulacionNovedad } from '../../dominio/objetos-valor';
import { RestriccionOperativa } from '../../dominio/agregados/restriccion-operativa';
import { Indisponibilidad } from '../../dominio/agregados/indisponibilidad';
import { RestriccionOperativaTypeOrmEntity } from './restriccion-operativa.typeorm-entity';
import { IndisponibilidadTypeOrmEntity } from './indisponibilidad.typeorm-entity';

export class MapeadorNovedadesTypeOrm {
    static restriccionADominio(entity: RestriccionOperativaTypeOrmEntity): RestriccionOperativa {
        return RestriccionOperativa.reconstituir({
            id: new IdentificadorUuid(entity.id),
            empresaId: new IdentificadorUuid(entity.empresaId),
            empleadoId: new IdentificadorUuid(entity.empleadoId),
            tipo: entity.tipo,
            inicio: new FechaCivil(entity.inicio),
            fin: entity.fin ? new FechaCivil(entity.fin) : undefined,
            mensajeOperativo: MensajeOperativo.crear(entity.mensajeOperativo),
            anuladaEn: entity.anuladaEn ? FechaHoraUtc.desdeDate(entity.anuladaEn) : undefined,
            anuladaPorCuentaId: entity.anuladaPorCuentaId ? new IdentificadorUuid(entity.anuladaPorCuentaId) : undefined,
            motivoAnulacion: entity.motivoAnulacion ? MotivoAnulacionNovedad.crear(entity.motivoAnulacion) : undefined,
            version: entity.version,
            creadoEn: FechaHoraUtc.desdeDate(entity.creadoEn),
            actualizadoEn: FechaHoraUtc.desdeDate(entity.actualizadoEn),
        });
    }

    static restriccionAPersistencia(dominio: RestriccionOperativa): RestriccionOperativaTypeOrmEntity {
        const entity = new RestriccionOperativaTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.empresaId = dominio.empresaId.valor;
        entity.empleadoId = dominio.empleadoId.valor;
        entity.tipo = dominio.tipo;
        entity.inicio = dominio.inicio.valor;
        entity.fin = dominio.fin?.valor ?? null;
        entity.mensajeOperativo = dominio.mensajeOperativo.valor;
        entity.anuladaEn = dominio.anuladaEn ? dominio.anuladaEn.aDate() : null;
        entity.anuladaPorCuentaId = dominio.anuladaPorCuentaId ? dominio.anuladaPorCuentaId.valor : null;
        entity.motivoAnulacion = dominio.motivoAnulacion ? dominio.motivoAnulacion.valor : null;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn.aDate();
        entity.actualizadoEn = dominio.actualizadoEn.aDate();
        return entity;
    }

    static indisponibilidadADominio(entity: IndisponibilidadTypeOrmEntity): Indisponibilidad {
        return Indisponibilidad.reconstituir({
            id: new IdentificadorUuid(entity.id),
            empresaId: new IdentificadorUuid(entity.empresaId),
            empleadoId: new IdentificadorUuid(entity.empleadoId),
            tipo: entity.tipo as TipoIndisponibilidad,
            inicio: new FechaCivil(entity.inicio),
            fin: new FechaCivil(entity.fin),
            mensajeOperativo: MensajeOperativo.crear(entity.mensajeOperativo),
            archivoId: entity.archivoId ? new IdentificadorUuid(entity.archivoId) : undefined,
            anuladaEn: entity.anuladaEn ? FechaHoraUtc.desdeDate(entity.anuladaEn) : undefined,
            anuladaPorCuentaId: entity.anuladaPorCuentaId ? new IdentificadorUuid(entity.anuladaPorCuentaId) : undefined,
            motivoAnulacion: entity.motivoAnulacion ? MotivoAnulacionNovedad.crear(entity.motivoAnulacion) : undefined,
            version: entity.version,
            creadoEn: FechaHoraUtc.desdeDate(entity.creadoEn),
            actualizadoEn: FechaHoraUtc.desdeDate(entity.actualizadoEn),
        });
    }

    static indisponibilidadAPersistencia(dominio: Indisponibilidad): IndisponibilidadTypeOrmEntity {
        const entity = new IndisponibilidadTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.empresaId = dominio.empresaId.valor;
        entity.empleadoId = dominio.empleadoId.valor;
        entity.tipo = dominio.tipo;
        entity.inicio = dominio.inicio.valor;
        entity.fin = dominio.fin.valor;
        entity.mensajeOperativo = dominio.mensajeOperativo.valor;
        entity.archivoId = dominio.archivoId ? dominio.archivoId.valor : null;
        entity.anuladaEn = dominio.anuladaEn ? dominio.anuladaEn.aDate() : null;
        entity.anuladaPorCuentaId = dominio.anuladaPorCuentaId ? dominio.anuladaPorCuentaId.valor : null;
        entity.motivoAnulacion = dominio.motivoAnulacion ? dominio.motivoAnulacion.valor : null;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn.aDate();
        entity.actualizadoEn = dominio.actualizadoEn.aDate();
        return entity;
    }
}
