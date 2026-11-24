import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { Implantacion } from '../../../../dominio/agregados/implantacion';
import { EstadoImplantacion } from '../../../../dominio/enumeraciones';
import { SuperficieHectareas, SectorLote, FechaImplantacion } from '../../../../dominio/objetos-valor';
import { ImplantacionTypeOrmEntity } from '../entidades/implantacion.typeorm-entity';

export class MapeadorImplantacionTypeOrm {
    public static aDominio(entity: ImplantacionTypeOrmEntity): Implantacion {
        return Implantacion.reconstituir({
            id: new IdentificadorUuid(entity.id),
            empresaId: new IdentificadorUuid(entity.empresaId),
            loteId: new IdentificadorUuid(entity.loteId),
            cultivoId: new IdentificadorUuid(entity.cultivoId),
            variedadId: entity.variedadId ? new IdentificadorUuid(entity.variedadId) : null,
            superficieHectareas: SuperficieHectareas.crear(Number(entity.superficieHectareas)),
            sector: entity.sector ? SectorLote.crear(entity.sector) : null,
            fechaImplantacion: FechaImplantacion.crear(entity.fechaImplantacion),
            estado: entity.estado as EstadoImplantacion,
            fechaFinalizacion: entity.fechaFinalizacion,
            motivoFinalizacion: entity.motivoFinalizacion,
            version: entity.version,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        });
    }

    public static aPersistencia(dominio: Implantacion): ImplantacionTypeOrmEntity {
        const entity = new ImplantacionTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.empresaId = dominio.empresaId.valor;
        entity.loteId = dominio.loteId.valor;
        entity.cultivoId = dominio.cultivoId.valor;
        entity.variedadId = dominio.variedadId?.valor ?? null;
        entity.superficieHectareas = dominio.superficieHectareas.valor;
        entity.sector = dominio.sector?.valor ?? null;
        entity.sectorNormalizado = dominio.sector?.normalizado ?? null;
        entity.fechaImplantacion = dominio.fechaImplantacion.valor;
        entity.estado = dominio.estado;
        entity.fechaFinalizacion = dominio.fechaFinalizacion;
        entity.motivoFinalizacion = dominio.motivoFinalizacion;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;
        return entity;
    }
}
