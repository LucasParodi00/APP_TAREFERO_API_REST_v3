import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { Cultivo } from '../../../../dominio/agregados/cultivo';
import { EstadoCultivo } from '../../../../dominio/enumeraciones';
import { CodigoCultivo, NombreCultivo } from '../../../../dominio/objetos-valor';
import { CultivoTypeOrmEntity } from '../entidades/cultivo.typeorm-entity';

export class MapeadorCultivoTypeOrm {
    public static aDominio(entity: CultivoTypeOrmEntity): Cultivo {
        return Cultivo.reconstituir({
            id: new IdentificadorUuid(entity.id),
            codigo: CodigoCultivo.crear(entity.codigo),
            nombre: NombreCultivo.crear(entity.nombre),
            descripcion: entity.descripcion,
            estado: entity.estado as EstadoCultivo,
            fechaCreacion: entity.creadoEn,
            fechaActualizacion: entity.actualizadoEn,
        });
    }

    public static aPersistencia(dominio: Cultivo): CultivoTypeOrmEntity {
        const entity = new CultivoTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.codigo = dominio.codigo.valor;
        entity.nombre = dominio.nombre.valor;
        entity.nombreNormalizado = dominio.nombre.normalizar();
        entity.descripcion = dominio.descripcion;
        entity.estado = dominio.estado;
        entity.creadoEn = dominio.fechaCreacion;
        entity.actualizadoEn = dominio.fechaActualizacion;
        return entity;
    }
}
