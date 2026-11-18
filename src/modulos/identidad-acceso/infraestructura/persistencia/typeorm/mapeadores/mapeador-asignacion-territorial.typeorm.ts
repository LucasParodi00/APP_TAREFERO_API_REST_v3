import { AsignacionTerritorialCapataz } from '../../../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { EstadoAsignacionTerritorial } from '../../../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { AsignacionTerritorialCapatazTypeOrmEntity } from '../entidades/asignacion-territorial-capataz.typeorm-entity';

export class MapeadorAsignacionTerritorialTypeOrm {
    static aDominio(entity: AsignacionTerritorialCapatazTypeOrmEntity): AsignacionTerritorialCapataz {
        return AsignacionTerritorialCapataz.reconstituir({
            id: entity.id,
            empresaId: entity.empresaId,
            cuentaEmpresaId: entity.cuentaEmpresaId,
            chacraId: entity.chacraId,
            estado: entity.estado as EstadoAsignacionTerritorial,
            version: entity.version,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        });
    }

    static aPersistencia(dominio: AsignacionTerritorialCapataz): AsignacionTerritorialCapatazTypeOrmEntity {
        const entity = new AsignacionTerritorialCapatazTypeOrmEntity();
        entity.id = dominio.id;
        entity.empresaId = dominio.empresaId;
        entity.cuentaEmpresaId = dominio.cuentaEmpresaId;
        entity.chacraId = dominio.chacraId;
        entity.estado = dominio.estado;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;
        return entity;
    }
}
