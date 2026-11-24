import { Repository } from 'typeorm';
import {
    ConsultaCampanas,
    FiltrosConsultaCampanas,
    CampanaLectura,
} from '../../../../aplicacion/puertos/consulta-campanas.puerto';
import { CampanaTypeOrmEntity } from '../entidades/campana.typeorm-entity';

export class ConsultaCampanasTypeOrm implements ConsultaCampanas {
    constructor(private readonly repo: Repository<CampanaTypeOrmEntity>) {}

    public async obtenerPorId(id: string, empresaId: string): Promise<CampanaLectura | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
            relations: { alcances: true },
        });

        return entity ? this.mapearLectura(entity) : null;
    }

    public async listar(filtros: FiltrosConsultaCampanas): Promise<CampanaLectura[]> {
        const query = this.repo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.alcances', 'alcances')
            .where('c.empresa_id = :empresaId', { empresaId: filtros.empresaId });

        if (filtros.estado) {
            query.andWhere('c.estado = :estado', { estado: filtros.estado });
        }

        if (filtros.anio) {
            query.andWhere('c.fecha_inicio LIKE :anio', { anio: `${filtros.anio}%` });
        }

        query.orderBy('c.fecha_inicio', 'DESC');

        const entities = await query.getMany();
        return entities.map((e) => this.mapearLectura(e));
    }

    private mapearLectura(entity: CampanaTypeOrmEntity): CampanaLectura {
        return {
            id: entity.id,
            empresaId: entity.empresaId,
            nombre: entity.nombre,
            fechaInicio: entity.fechaInicio,
            fechaFinTentativa: entity.fechaFinTentativa,
            fechaFinReal: entity.fechaFinReal,
            estado: entity.estado,
            version: entity.version,
            alcances: entity.alcances
                ? entity.alcances.map((a) => ({
                      id: a.id,
                      campanaId: a.campanaId,
                      loteId: a.loteId,
                      implantacionId: a.implantacionId,
                      origen: a.origen,
                      creadoEn: a.creadoEn,
                  }))
                : [],
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        };
    }
}
