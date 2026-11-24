import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { CicloProductivo } from '../../../../dominio/entidades/ciclo-productivo';
import { EstadoCicloProductivo } from '../../../../dominio/enumeraciones';
import { CicloProductivoTypeOrmEntity } from '../entidades/ciclo-productivo.typeorm-entity';

export class MapeadorCicloProductivoTypeOrm {
    public static aDominio(entity: CicloProductivoTypeOrmEntity): CicloProductivo {
        return CicloProductivo.reconstituir({
            id: new IdentificadorUuid(entity.id),
            campanaId: new IdentificadorUuid(entity.campanaId),
            implantacionId: new IdentificadorUuid(entity.implantacionId),
            loteId: new IdentificadorUuid(entity.loteId),
            estado: entity.estado as EstadoCicloProductivo,
            fechaInicio: entity.fechaInicio,
            fechaFin: entity.fechaFin,
            motivoFinalizacion: entity.motivoFinalizacion,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        });
    }

    public static aPersistencia(dominio: CicloProductivo): CicloProductivoTypeOrmEntity {
        const entity = new CicloProductivoTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.campanaId = dominio.campanaId.valor;
        entity.implantacionId = dominio.implantacionId.valor;
        entity.loteId = dominio.loteId.valor;
        entity.estado = dominio.estado;
        entity.fechaInicio = dominio.fechaInicio;
        entity.fechaFin = dominio.fechaFin;
        entity.motivoFinalizacion = dominio.motivoFinalizacion;
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;
        return entity;
    }
}
