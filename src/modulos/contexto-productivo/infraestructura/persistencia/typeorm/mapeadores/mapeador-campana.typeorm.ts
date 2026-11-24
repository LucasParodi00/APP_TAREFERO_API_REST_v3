import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { Campana } from '../../../../dominio/agregados/campana';
import { AlcanceCampana, CicloProductivo } from '../../../../dominio/entidades';
import { EstadoCampana, OrigenAlcanceCampana, EstadoCicloProductivo } from '../../../../dominio/enumeraciones';
import { NombreCampana, PeriodoCampana } from '../../../../dominio/objetos-valor';
import { CampanaTypeOrmEntity } from '../entidades/campana.typeorm-entity';
import { AlcanceCampanaTypeOrmEntity } from '../entidades/alcance-campana.typeorm-entity';
import { CicloProductivoTypeOrmEntity } from '../entidades/ciclo-productivo.typeorm-entity';

export class MapeadorCampanaTypeOrm {
    public static aDominio(entity: CampanaTypeOrmEntity): Campana {
        const alcances = entity.alcances
            ? entity.alcances.map((a) =>
                  AlcanceCampana.reconstituir({
                      id: new IdentificadorUuid(a.id),
                      campanaId: new IdentificadorUuid(a.campanaId),
                      loteId: new IdentificadorUuid(a.loteId),
                      implantacionId: a.implantacionId ? new IdentificadorUuid(a.implantacionId) : null,
                      origen: a.origen as OrigenAlcanceCampana,
                      creadoEn: a.creadoEn,
                  }),
              )
            : [];

        const ciclos = entity.ciclos
            ? entity.ciclos.map((c) =>
                  CicloProductivo.reconstituir({
                      id: new IdentificadorUuid(c.id),
                      campanaId: new IdentificadorUuid(c.campanaId),
                      implantacionId: new IdentificadorUuid(c.implantacionId),
                      loteId: new IdentificadorUuid(c.loteId),
                      estado: c.estado as EstadoCicloProductivo,
                      fechaInicio: c.fechaInicio,
                      fechaFin: c.fechaFin,
                      motivoFinalizacion: c.motivoFinalizacion,
                      creadoEn: c.creadoEn,
                      actualizadoEn: c.actualizadoEn,
                  }),
              )
            : [];

        return Campana.reconstituir({
            id: new IdentificadorUuid(entity.id),
            empresaId: new IdentificadorUuid(entity.empresaId),
            nombre: NombreCampana.crear(entity.nombre),
            periodo: PeriodoCampana.crear(entity.fechaInicio, entity.fechaFinTentativa, entity.fechaFinReal),
            estado: entity.estado as EstadoCampana,
            alcances,
            ciclos,
            version: entity.version,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        });
    }

    public static aPersistencia(dominio: Campana): CampanaTypeOrmEntity {
        const entity = new CampanaTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.empresaId = dominio.empresaId.valor;
        entity.nombre = dominio.nombre.valor;
        entity.nombreNormalizado = dominio.nombre.valor.trim().toLowerCase();
        entity.fechaInicio = dominio.periodo.fechaInicio;
        entity.fechaFinTentativa = dominio.periodo.fechaFinTentativa;
        entity.fechaFinReal = dominio.periodo.fechaFinReal;
        entity.estado = dominio.estado;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;

        entity.alcances = dominio.alcances.map((a) => {
            const ae = new AlcanceCampanaTypeOrmEntity();
            ae.id = a.id.valor;
            ae.campanaId = a.campanaId.valor;
            ae.loteId = a.loteId.valor;
            ae.implantacionId = a.implantacionId?.valor ?? null;
            ae.origen = a.origen;
            ae.creadoEn = a.creadoEn;
            ae.campana = entity;
            return ae;
        });

        entity.ciclos = dominio.ciclos.map((c) => {
            const ce = new CicloProductivoTypeOrmEntity();
            ce.id = c.id.valor;
            ce.campanaId = c.campanaId.valor;
            ce.implantacionId = c.implantacionId.valor;
            ce.loteId = c.loteId.valor;
            ce.estado = c.estado;
            ce.fechaInicio = c.fechaInicio;
            ce.fechaFin = c.fechaFin;
            ce.motivoFinalizacion = c.motivoFinalizacion;
            ce.creadoEn = c.creadoEn;
            ce.actualizadoEn = c.actualizadoEn;
            ce.campana = entity;
            return ce;
        });

        return entity;
    }
}
