import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import type { RepositorioProblemasSanitarios, FiltroListarProblemasSanitarios } from '../../dominio';
import { ProblemaSanitario } from '../../dominio/agregados/problema-sanitario';
import { ProblemaSanitarioTypeOrmEntity } from './problema-sanitario.typeorm-entity';
import { MapeadorProblemaSanitarioTypeOrm } from './mapeadores';

@Injectable()
export class RepositorioProblemasSanitariosTypeOrm implements RepositorioProblemasSanitarios {
    private readonly repo: Repository<ProblemaSanitarioTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(ProblemaSanitarioTypeOrmEntity);
    }

    async guardar(problema: ProblemaSanitario): Promise<void> {
        const entity = MapeadorProblemaSanitarioTypeOrm.aPersistencia(problema);
        await this.repo.save(entity);
    }

    async obtenerPorId(empresaId: string, id: string): Promise<ProblemaSanitario | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
        });
        if (!entity) {
            return null;
        }
        return MapeadorProblemaSanitarioTypeOrm.aDominio(entity);
    }

    async buscarPorNombre(empresaId: string, nombre: string): Promise<ProblemaSanitario | null> {
        const entity = await this.repo.findOne({
            where: { empresaId, nombre },
        });
        if (!entity) {
            return null;
        }
        return MapeadorProblemaSanitarioTypeOrm.aDominio(entity);
    }

    async listarPorEmpresa(empresaId: string, filtro?: FiltroListarProblemasSanitarios): Promise<ProblemaSanitario[]> {
        const qb = this.repo.createQueryBuilder('p').where('p.empresa_id = :empresaId', { empresaId });

        if (filtro?.estado) {
            qb.andWhere('p.estado = :estado', { estado: filtro.estado });
        }
        if (filtro?.cultivoId) {
            qb.andWhere('p.cultivo_ids ::jsonb @> :cultivoJson', {
                cultivoJson: JSON.stringify([filtro.cultivoId]),
            });
        }

        qb.orderBy('p.nombre', 'ASC');

        if (filtro?.limite) {
            qb.limit(filtro.limite);
        }
        if (filtro?.desplazamiento) {
            qb.offset(filtro.desplazamiento);
        }

        const entities = await qb.getMany();
        return entities.map((e) => MapeadorProblemaSanitarioTypeOrm.aDominio(e));
    }

    async contarPorEmpresa(empresaId: string, filtro?: FiltroListarProblemasSanitarios): Promise<number> {
        const qb = this.repo.createQueryBuilder('p').where('p.empresa_id = :empresaId', { empresaId });

        if (filtro?.estado) {
            qb.andWhere('p.estado = :estado', { estado: filtro.estado });
        }
        if (filtro?.cultivoId) {
            qb.andWhere('p.cultivo_ids ::jsonb @> :cultivoJson', {
                cultivoJson: JSON.stringify([filtro.cultivoId]),
            });
        }

        return qb.getCount();
    }
}
