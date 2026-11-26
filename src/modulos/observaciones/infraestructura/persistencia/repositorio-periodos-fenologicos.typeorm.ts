import { Injectable } from '@nestjs/common';
import { DataSource, Repository, IsNull } from 'typeorm';
import type { RepositorioPeriodosFenologicos } from '../../dominio';
import { PeriodoFenologico } from '../../dominio/agregados/periodo-fenologico';
import { PeriodoFenologicoTypeOrmEntity } from './periodo-fenologico.typeorm-entity';
import { MapeadorPeriodoFenologicoTypeOrm } from './mapeadores';

@Injectable()
export class RepositorioPeriodosFenologicosTypeOrm implements RepositorioPeriodosFenologicos {
    private readonly repo: Repository<PeriodoFenologicoTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(PeriodoFenologicoTypeOrmEntity);
    }

    async guardar(periodo: PeriodoFenologico): Promise<void> {
        const entity = MapeadorPeriodoFenologicoTypeOrm.aPersistencia(periodo);
        await this.repo.save(entity);
    }

    async obtenerPorId(empresaId: string, id: string): Promise<PeriodoFenologico | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
        });
        if (!entity) {
            return null;
        }
        return MapeadorPeriodoFenologicoTypeOrm.aDominio(entity);
    }

    async buscarVigentePorImplantacion(empresaId: string, implantacionId: string): Promise<PeriodoFenologico | null> {
        const entity = await this.repo.findOne({
            where: {
                empresaId,
                implantacionId,
                fechaFin: IsNull(),
            },
        });
        if (!entity) {
            return null;
        }
        return MapeadorPeriodoFenologicoTypeOrm.aDominio(entity);
    }

    async listarPorImplantacion(empresaId: string, implantacionId: string): Promise<PeriodoFenologico[]> {
        const entities = await this.repo.find({
            where: { empresaId, implantacionId },
            order: { fechaInicio: 'ASC' },
        });
        return entities.map((e) => MapeadorPeriodoFenologicoTypeOrm.aDominio(e));
    }
}
