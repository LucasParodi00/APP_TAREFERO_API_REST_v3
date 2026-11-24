import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { Variedad } from '../../../../dominio/agregados/variedad';
import { EstadoVariedad } from '../../../../dominio/enumeraciones';
import { CodigoVariedad, NombreVariedad } from '../../../../dominio/objetos-valor';
import { VariedadTypeOrmEntity } from '../entidades/variedad.typeorm-entity';

export class MapeadorVariedadTypeOrm {
    public static aDominio(entity: VariedadTypeOrmEntity): Variedad {
        return Variedad.reconstituir({
            id: new IdentificadorUuid(entity.id),
            cultivoId: new IdentificadorUuid(entity.cultivoId),
            codigo: CodigoVariedad.crear(entity.codigo),
            nombre: NombreVariedad.crear(entity.nombre),
            descripcion: entity.descripcion,
            estado: entity.estado as EstadoVariedad,
            fechaCreacion: entity.creadoEn,
            fechaActualizacion: entity.actualizadoEn,
        });
    }

    public static aPersistencia(dominio: Variedad): VariedadTypeOrmEntity {
        const entity = new VariedadTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.cultivoId = dominio.cultivoId.valor;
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
