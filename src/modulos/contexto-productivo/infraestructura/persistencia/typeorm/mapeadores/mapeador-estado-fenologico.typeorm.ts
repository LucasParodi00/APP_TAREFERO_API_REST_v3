import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { EstadoFenologico } from '../../../../dominio/agregados/estado-fenologico';
import { EstadoFenologicoEntidad } from '../../../../dominio/enumeraciones';
import { CodigoEstadoFenologico, OrdenEstadoFenologico } from '../../../../dominio/objetos-valor';
import { EstadoFenologicoTypeOrmEntity } from '../entidades/estado-fenologico.typeorm-entity';

export class MapeadorEstadoFenologicoTypeOrm {
    public static aDominio(entity: EstadoFenologicoTypeOrmEntity): EstadoFenologico {
        return EstadoFenologico.reconstituir({
            id: new IdentificadorUuid(entity.id),
            empresaId: new IdentificadorUuid(entity.empresaId),
            cultivoId: new IdentificadorUuid(entity.cultivoId),
            codigo: CodigoEstadoFenologico.crear(entity.codigo),
            nombre: entity.nombre,
            descripcion: entity.descripcion,
            orden: OrdenEstadoFenologico.crear(entity.orden),
            estado: entity.estado as EstadoFenologicoEntidad,
        });
    }

    public static aPersistencia(dominio: EstadoFenologico): EstadoFenologicoTypeOrmEntity {
        const entity = new EstadoFenologicoTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.empresaId = dominio.empresaId.valor;
        entity.cultivoId = dominio.cultivoId.valor;
        entity.codigo = dominio.codigo.valor;
        entity.nombre = dominio.nombre;
        entity.descripcion = dominio.descripcion;
        entity.orden = dominio.orden.valor;
        entity.estado = dominio.estado;
        return entity;
    }
}
