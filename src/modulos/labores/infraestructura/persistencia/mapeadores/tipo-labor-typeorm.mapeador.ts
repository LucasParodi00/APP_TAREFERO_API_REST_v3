import { TipoLabor } from '../../../dominio/entidades/tipo-labor.entidad';
import { MagnitudConfiguracion } from '../../../dominio/entidades/magnitud-configuracion.entidad';
import { CodigoTipoLabor } from '../../../dominio/objetos-valor/codigo-tipo-labor.vo';
import { NombreTipoLabor } from '../../../dominio/objetos-valor/nombre-tipo-labor.vo';
import { EstadoTipoLabor, TipoContextoRequerido, TipoMagnitud } from '../../../dominio/enumeraciones';
import { TipoLaborTypeOrmEntity } from '../entidades/tipo-labor.typeorm-entity';
import { MagnitudTipoLaborTypeOrmEntity } from '../entidades/magnitud-tipo-labor.typeorm-entity';

export class MapeadorTipoLaborTypeOrm {
    public static aPersistencia(dominio: TipoLabor): TipoLaborTypeOrmEntity {
        const entity = new TipoLaborTypeOrmEntity();
        entity.id = dominio.id;
        entity.empresaId = dominio.empresaId;
        entity.codigo = dominio.codigo.valor;
        entity.nombre = dominio.nombre.valor;
        entity.descripcion = dominio.descripcion;
        entity.contextosRequeridos = [...dominio.contextosRequeridos];
        entity.estado = dominio.estado;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;

        entity.magnitudes = dominio.magnitudes.map((m) => {
            const magEntity = new MagnitudTipoLaborTypeOrmEntity();
            magEntity.id = m.id;
            magEntity.empresaId = dominio.empresaId;
            magEntity.tipoLaborId = dominio.id;
            magEntity.magnitud = m.tipoMagnitud;
            magEntity.unidadId = m.unidadId;
            magEntity.requeridaParaConfirmar = m.requeridaParaConfirmar;
            magEntity.permiteAtribucionIndividual = m.permiteAtribucionIndividual;
            return magEntity;
        });

        return entity;
    }

    public static aDominio(entity: TipoLaborTypeOrmEntity): TipoLabor {
        const magnitudes = (entity.magnitudes || []).map((m) =>
            MagnitudConfiguracion.reconstituir({
                id: m.id,
                tipoMagnitud: m.magnitud as TipoMagnitud,
                unidadId: m.unidadId,
                requeridaParaConfirmar: m.requeridaParaConfirmar,
                permiteAtribucionIndividual: m.permiteAtribucionIndividual,
            }),
        );

        return TipoLabor.reconstituir({
            id: entity.id,
            empresaId: entity.empresaId,
            codigo: new CodigoTipoLabor(entity.codigo),
            nombre: new NombreTipoLabor(entity.nombre),
            descripcion: entity.descripcion,
            contextosRequeridos: (entity.contextosRequeridos || []) as TipoContextoRequerido[],
            magnitudes,
            estado: entity.estado as EstadoTipoLabor,
            version: entity.version,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        });
    }
}
