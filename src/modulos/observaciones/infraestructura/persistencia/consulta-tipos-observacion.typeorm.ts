import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import type { ConsultaTiposObservacionPuerto, FiltroListarTiposObservacion, RespuestaPaginada } from '../../aplicacion/puertos';
import type { TipoObservacionLectura } from '../../aplicacion/modelos-lectura';
import { TipoObservacionTypeOrmEntity } from './tipo-observacion.typeorm-entity';

@Injectable()
export class ConsultaTiposObservacionTypeOrm implements ConsultaTiposObservacionPuerto {
    private readonly repo: Repository<TipoObservacionTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(TipoObservacionTypeOrmEntity);
    }

    async listar(empresaId: string, filtro?: FiltroListarTiposObservacion): Promise<RespuestaPaginada<TipoObservacionLectura>> {
        const query = this.repo.createQueryBuilder('t').where('t.empresa_id = :empresaId', { empresaId });

        if (filtro?.estado) {
            query.andWhere('t.estado = :estado', { estado: filtro.estado });
        }

        query.orderBy('t.nombre', 'ASC');

        const limite = filtro?.limite ?? 20;
        const desplazamiento = filtro?.desplazamiento ?? 0;

        query.take(limite);
        query.skip(desplazamiento);

        const [entities, total] = await query.getManyAndCount();

        const elementos: TipoObservacionLectura[] = entities.map((e) => ({
            id: e.id,
            empresaId: e.empresaId,
            nombre: e.nombre,
            descripcion: e.descripcion,
            clasificacion: e.clasificacion,
            estado: e.estado,
            creadoEn: e.creadoEn,
            actualizadoEn: e.actualizadoEn,
        }));

        return {
            elementos,
            total,
            limite,
            desplazamiento,
        };
    }

    async consultarPorId(empresaId: string, id: string): Promise<TipoObservacionLectura | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
        });

        if (!entity) {
            return null;
        }

        return {
            id: entity.id,
            empresaId: entity.empresaId,
            nombre: entity.nombre,
            descripcion: entity.descripcion,
            clasificacion: entity.clasificacion,
            estado: entity.estado,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        };
    }
}
