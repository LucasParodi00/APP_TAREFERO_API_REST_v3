import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { TipoLabor } from '../../../dominio/entidades/tipo-labor.entidad';
import {
    TipoLaborRepositorioPuerto,
    FiltroListarTiposLabor,
    ResultadoPaginadoTiposLabor,
} from '../../../aplicacion/puertos/tipo-labor-repositorio.puerto';
import { TipoLaborTypeOrmEntity } from '../entidades/tipo-labor.typeorm-entity';
import { MagnitudTipoLaborTypeOrmEntity } from '../entidades/magnitud-tipo-labor.typeorm-entity';
import { MapeadorTipoLaborTypeOrm } from '../mapeadores/tipo-labor-typeorm.mapeador';

@Injectable()
export class TipoLaborTypeOrmRepositorio implements TipoLaborRepositorioPuerto {
    private readonly repo: Repository<TipoLaborTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(TipoLaborTypeOrmEntity);
    }

    async guardar(tipo: TipoLabor): Promise<void> {
        const entity = MapeadorTipoLaborTypeOrm.aPersistencia(tipo);
        await this.dataSource.transaction(async (manager) => {
            await manager.getRepository(MagnitudTipoLaborTypeOrmEntity).delete({
                tipoLaborId: tipo.id,
            });
            await manager.getRepository(TipoLaborTypeOrmEntity).save(entity);
        });
    }

    async obtenerPorId(empresaId: string, id: string): Promise<TipoLabor | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
            relations: { magnitudes: true },
        });
        if (!entity) {
            return null;
        }
        return MapeadorTipoLaborTypeOrm.aDominio(entity);
    }

    async buscarPorCodigo(empresaId: string, codigo: string): Promise<TipoLabor | null> {
        const entity = await this.repo
            .createQueryBuilder('t')
            .leftJoinAndSelect('t.magnitudes', 'm')
            .where('t.empresa_id = :empresaId', { empresaId })
            .andWhere('UPPER(t.codigo) = UPPER(:codigo)', { codigo: codigo.trim() })
            .getOne();

        if (!entity) {
            return null;
        }
        return MapeadorTipoLaborTypeOrm.aDominio(entity);
    }

    async buscarPorNombre(empresaId: string, nombre: string): Promise<TipoLabor | null> {
        const entity = await this.repo
            .createQueryBuilder('t')
            .leftJoinAndSelect('t.magnitudes', 'm')
            .where('t.empresa_id = :empresaId', { empresaId })
            .andWhere('LOWER(t.nombre) = LOWER(:nombre)', { nombre: nombre.trim() })
            .getOne();

        if (!entity) {
            return null;
        }
        return MapeadorTipoLaborTypeOrm.aDominio(entity);
    }

    async listar(empresaId: string, filtro?: FiltroListarTiposLabor): Promise<ResultadoPaginadoTiposLabor> {
        const qb = this.repo
            .createQueryBuilder('t')
            .leftJoinAndSelect('t.magnitudes', 'm')
            .where('t.empresa_id = :empresaId', { empresaId });

        if (filtro?.estado) {
            qb.andWhere('t.estado = :estado', { estado: filtro.estado });
        }

        qb.orderBy('t.nombre', 'ASC');

        const limite = filtro?.limite ?? 20;
        const desplazamiento = filtro?.desplazamiento ?? 0;

        qb.take(limite).skip(desplazamiento);

        const [entities, total] = await qb.getManyAndCount();

        return {
            elementos: entities.map((e) => MapeadorTipoLaborTypeOrm.aDominio(e)),
            total,
            limite,
            desplazamiento,
        };
    }
}
