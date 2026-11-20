import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { TipoObservacion } from '../../dominio/agregados/tipo-observacion';
import { RepositorioTiposObservacion } from '../../dominio/repositorios/repositorio-tipos-observacion';
import { TipoObservacionTypeOrmEntity } from './tipo-observacion.typeorm-entity';
import { MapeadorTipoObservacionTypeOrm } from './mapeadores';

@Injectable()
export class RepositorioTiposObservacionTypeOrm implements RepositorioTiposObservacion {
    private readonly repo: Repository<TipoObservacionTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(TipoObservacionTypeOrmEntity);
    }

    async guardar(tipo: TipoObservacion): Promise<void> {
        const entity = MapeadorTipoObservacionTypeOrm.aPersistencia(tipo);
        await this.repo.save(entity);
    }

    async obtenerPorId(id: string, empresaId: string): Promise<TipoObservacion | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
        });
        if (!entity) {
            return null;
        }
        return MapeadorTipoObservacionTypeOrm.aDominio(entity);
    }

    async buscarPorNombre(nombre: string, empresaId: string): Promise<TipoObservacion | null> {
        const entity = await this.repo
            .createQueryBuilder('t')
            .where('t.empresa_id = :empresaId', { empresaId })
            .andWhere('LOWER(t.nombre) = LOWER(:nombre)', { nombre: nombre.trim() })
            .getOne();

        if (!entity) {
            return null;
        }
        return MapeadorTipoObservacionTypeOrm.aDominio(entity);
    }

    async listarPorEmpresa(empresaId: string, soloActivos = false): Promise<TipoObservacion[]> {
        const query = this.repo.createQueryBuilder('t').where('t.empresa_id = :empresaId', { empresaId });

        if (soloActivos) {
            query.andWhere("t.estado = 'ACTIVO'");
        }

        query.orderBy('t.nombre', 'ASC');

        const entities = await query.getMany();
        return entities.map((e) => MapeadorTipoObservacionTypeOrm.aDominio(e));
    }
}
