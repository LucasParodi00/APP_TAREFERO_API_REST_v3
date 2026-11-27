import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { OrdenLabor } from '../../../dominio/entidades/orden-labor.entidad';
import {
    OrdenLaborRepositorioPuerto,
    FiltroListarOrdenesLabor,
    ResultadoPaginadoOrdenesLabor,
} from '../../../aplicacion/puertos/orden-labor-repositorio.puerto';
import { OrdenLaborTypeOrmEntity } from '../entidades/orden-labor.typeorm-entity';
import { AsignacionOrdenTypeOrmEntity } from '../entidades/asignacion-orden.typeorm-entity';
import { EvidenciaLaborTypeOrmEntity } from '../entidades/evidencia-labor.typeorm-entity';
import { MapeadorOrdenLaborTypeOrm } from '../mapeadores/orden-labor-typeorm.mapeador';

@Injectable()
export class OrdenLaborTypeOrmRepositorio implements OrdenLaborRepositorioPuerto {
    private readonly repo: Repository<OrdenLaborTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(OrdenLaborTypeOrmEntity);
    }

    async guardar(orden: OrdenLabor): Promise<void> {
        const entity = MapeadorOrdenLaborTypeOrm.aPersistencia(orden);
        await this.dataSource.transaction(async (manager) => {
            await manager.getRepository(AsignacionOrdenTypeOrmEntity).delete({
                ordenLaborId: orden.id,
            });
            await manager.getRepository(EvidenciaLaborTypeOrmEntity).delete({
                ordenLaborId: orden.id,
            });
            await manager.getRepository(OrdenLaborTypeOrmEntity).save(entity);
        });
    }

    async obtenerPorId(empresaId: string, id: string): Promise<OrdenLabor | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
            relations: { asignaciones: true, evidencias: true },
        });
        if (!entity) {
            return null;
        }
        return MapeadorOrdenLaborTypeOrm.aDominio(entity);
    }

    async listar(empresaId: string, filtro?: FiltroListarOrdenesLabor): Promise<ResultadoPaginadoOrdenesLabor> {
        const limite = filtro?.limite ?? 20;
        const desplazamiento = filtro?.desplazamiento ?? 0;

        const qb = this.repo
            .createQueryBuilder('o')
            .leftJoinAndSelect('o.asignaciones', 'a')
            .leftJoinAndSelect('o.evidencias', 'e')
            .where('o.empresa_id = :empresaId', { empresaId });

        if (filtro?.campaniaId) {
            qb.andWhere('o.campania_id = :campaniaId', { campaniaId: filtro.campaniaId });
        }

        if (filtro?.estado) {
            qb.andWhere('o.estado = :estado', { estado: filtro.estado });
        }

        if (filtro?.chacraId) {
            qb.andWhere('o.chacra_id = :chacraId', { chacraId: filtro.chacraId });
        }

        if (filtro?.loteId) {
            qb.andWhere('o.lote_id = :loteId', { loteId: filtro.loteId });
        }

        if (filtro?.tipoLaborId) {
            qb.andWhere('o.tipo_labor_id = :tipoLaborId', { tipoLaborId: filtro.tipoLaborId });
        }

        qb.orderBy('o.creado_en', 'DESC').skip(desplazamiento).take(limite);

        const [elementos, total] = await qb.getManyAndCount();

        return {
            elementos: elementos.map((e) => MapeadorOrdenLaborTypeOrm.aDominio(e)),
            total,
            limite,
            desplazamiento,
        };
    }
}
