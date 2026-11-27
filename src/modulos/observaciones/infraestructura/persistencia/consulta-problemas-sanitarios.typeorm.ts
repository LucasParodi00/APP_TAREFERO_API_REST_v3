import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import type {
    ConsultaProblemasSanitariosPuerto,
    RespuestaPaginada,
} from '../../aplicacion/puertos';
import type { FiltroListarProblemasSanitarios } from '../../dominio';
import type { ProblemaSanitarioLectura } from '../../aplicacion/modelos-lectura';
import { ProblemaSanitarioTypeOrmEntity } from './problema-sanitario.typeorm-entity';

@Injectable()
export class ConsultaProblemasSanitariosTypeOrm implements ConsultaProblemasSanitariosPuerto {
    private readonly repo: Repository<ProblemaSanitarioTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(ProblemaSanitarioTypeOrmEntity);
    }

    async listar(
        empresaId: string,
        filtro?: FiltroListarProblemasSanitarios,
    ): Promise<RespuestaPaginada<ProblemaSanitarioLectura>> {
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

        const limite = filtro?.limite ?? 20;
        const desplazamiento = filtro?.desplazamiento ?? 0;

        const [entities, total] = await qb.take(limite).skip(desplazamiento).getManyAndCount();

        const elementos: ProblemaSanitarioLectura[] = entities.map((e) => ({
            id: e.id,
            empresaId: e.empresaId,
            nombre: e.nombre,
            descripcion: e.descripcion,
            cultivoIds: e.cultivoIds || [],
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

    async consultarPorId(empresaId: string, id: string): Promise<ProblemaSanitarioLectura | null> {
        const e = await this.repo.findOne({
            where: { id, empresaId },
        });
        if (!e) {
            return null;
        }

        return {
            id: e.id,
            empresaId: e.empresaId,
            nombre: e.nombre,
            descripcion: e.descripcion,
            cultivoIds: e.cultivoIds || [],
            estado: e.estado,
            creadoEn: e.creadoEn,
            actualizadoEn: e.actualizadoEn,
        };
    }
}
