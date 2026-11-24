import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { HabilitacionCultivoEmpresa } from '../../../../dominio/agregados/habilitacion-cultivo-empresa';
import { HabilitacionVariedadEmpresa } from '../../../../dominio/agregados/habilitacion-variedad-empresa';
import { EstadoHabilitacion } from '../../../../dominio/enumeraciones';
import { HabilitacionCultivoEmpresaTypeOrmEntity } from '../entidades/habilitacion-cultivo-empresa.typeorm-entity';
import { HabilitacionVariedadEmpresaTypeOrmEntity } from '../entidades/habilitacion-variedad-empresa.typeorm-entity';

export class MapeadorHabilitacionesTypeOrm {
    public static aDominioCultivo(entity: HabilitacionCultivoEmpresaTypeOrmEntity): HabilitacionCultivoEmpresa {
        return HabilitacionCultivoEmpresa.reconstituir({
            id: new IdentificadorUuid(entity.id),
            empresaId: new IdentificadorUuid(entity.empresaId),
            cultivoId: new IdentificadorUuid(entity.cultivoId),
            estado: entity.estado as EstadoHabilitacion,
        });
    }

    public static aPersistenciaCultivo(dominio: HabilitacionCultivoEmpresa): HabilitacionCultivoEmpresaTypeOrmEntity {
        const entity = new HabilitacionCultivoEmpresaTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.empresaId = dominio.empresaId.valor;
        entity.cultivoId = dominio.cultivoId.valor;
        entity.estado = dominio.estado;
        return entity;
    }

    public static aDominioVariedad(entity: HabilitacionVariedadEmpresaTypeOrmEntity): HabilitacionVariedadEmpresa {
        return HabilitacionVariedadEmpresa.reconstituir({
            id: new IdentificadorUuid(entity.id),
            empresaId: new IdentificadorUuid(entity.empresaId),
            variedadId: new IdentificadorUuid(entity.variedadId),
            cultivoId: new IdentificadorUuid(entity.cultivoId),
            estado: entity.estado as EstadoHabilitacion,
        });
    }

    public static aPersistenciaVariedad(dominio: HabilitacionVariedadEmpresa): HabilitacionVariedadEmpresaTypeOrmEntity {
        const entity = new HabilitacionVariedadEmpresaTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.empresaId = dominio.empresaId.valor;
        entity.variedadId = dominio.variedadId.valor;
        entity.cultivoId = dominio.cultivoId.valor;
        entity.estado = dominio.estado;
        return entity;
    }
}
