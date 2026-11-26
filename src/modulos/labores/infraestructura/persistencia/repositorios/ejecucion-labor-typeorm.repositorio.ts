import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { EjecucionLabor } from '../../../dominio/entidades/ejecucion-labor.entidad';
import {
    EjecucionLaborRepositorioPuerto,
    FiltroListarEjecucionesLabor,
    ResultadoPaginadoEjecucionesLabor,
} from '../../../aplicacion/puertos/ejecucion-labor-repositorio.puerto';
import { EjecucionLaborTypeOrmEntity } from '../entidades/ejecucion-labor.typeorm-entity';
import { VersionEjecucionTypeOrmEntity } from '../entidades/version-ejecucion.typeorm-entity';
import { ParticipacionLaborTypeOrmEntity } from '../entidades/participacion-labor.typeorm-entity';
import { IntervaloParticipacionTypeOrmEntity } from '../entidades/intervalo-participacion.typeorm-entity';
import { ConsumoLaborTypeOrmEntity } from '../entidades/consumo-labor.typeorm-entity';
import { EventoEjecucionTypeOrmEntity } from '../entidades/evento-ejecucion.typeorm-entity';
import { EvidenciaLaborTypeOrmEntity } from '../entidades/evidencia-labor.typeorm-entity';
import { MapeadorEjecucionLaborTypeOrm } from '../mapeadores/ejecucion-labor-typeorm.mapeador';

@Injectable()
export class EjecucionLaborTypeOrmRepositorio implements EjecucionLaborRepositorioPuerto {
    private readonly repo: Repository<EjecucionLaborTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(EjecucionLaborTypeOrmEntity);
    }

    async guardar(ejecucion: EjecucionLabor): Promise<void> {
        const entity = MapeadorEjecucionLaborTypeOrm.aPersistencia(ejecucion);

        await this.dataSource.transaction(async (manager) => {
            // Guardar ejecucion raiz
            await manager.getRepository(EjecucionLaborTypeOrmEntity).save(entity);

            // Guardar versiones y sus elementos
            for (const v of entity.versiones ?? []) {
                await manager.getRepository(VersionEjecucionTypeOrmEntity).save(v);

                for (const p of v.participaciones ?? []) {
                    await manager.getRepository(ParticipacionLaborTypeOrmEntity).save(p);
                    if (p.intervalos && p.intervalos.length > 0) {
                        await manager.getRepository(IntervaloParticipacionTypeOrmEntity).save(p.intervalos);
                    }
                }

                if (v.consumos && v.consumos.length > 0) {
                    await manager.getRepository(ConsumoLaborTypeOrmEntity).save(v.consumos);
                }
            }

            // Guardar eventos
            if (entity.eventos && entity.eventos.length > 0) {
                await manager.getRepository(EventoEjecucionTypeOrmEntity).save(entity.eventos);
            }

            // Guardar evidencias
            if (entity.evidencias && entity.evidencias.length > 0) {
                await manager.getRepository(EvidenciaLaborTypeOrmEntity).save(entity.evidencias);
            }
        });
    }

    async obtenerPorId(empresaId: string, id: string): Promise<EjecucionLabor | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
            relations: {
                versiones: {
                    participaciones: {
                        intervalos: true,
                    },
                    consumos: true,
                },
                eventos: true,
                evidencias: true,
            },
        });

        if (!entity) {
            return null;
        }

        return MapeadorEjecucionLaborTypeOrm.aDominio(entity);
    }

    async listar(empresaId: string, filtro?: FiltroListarEjecucionesLabor): Promise<ResultadoPaginadoEjecucionesLabor> {
        const limite = filtro?.limite ?? 20;
        const desplazamiento = filtro?.desplazamiento ?? 0;

        const qb = this.repo
            .createQueryBuilder('e')
            .leftJoinAndSelect('e.versiones', 'v')
            .leftJoinAndSelect('v.participaciones', 'p')
            .leftJoinAndSelect('p.intervalos', 'i')
            .leftJoinAndSelect('v.consumos', 'c')
            .leftJoinAndSelect('e.eventos', 'ev')
            .leftJoinAndSelect('e.evidencias', 'evi')
            .where('e.empresa_id = :empresaId', { empresaId });

        if (filtro?.campaniaId) {
            qb.andWhere('e.campania_id = :campaniaId', { campaniaId: filtro.campaniaId });
        }

        if (filtro?.estado) {
            qb.andWhere('e.estado = :estado', { estado: filtro.estado });
        }

        if (filtro?.tipoLaborId) {
            qb.andWhere('e.tipo_labor_id = :tipoLaborId', { tipoLaborId: filtro.tipoLaborId });
        }

        if (filtro?.ordenLaborId) {
            qb.andWhere('e.orden_labor_id = :ordenLaborId', { ordenLaborId: filtro.ordenLaborId });
        }

        if (filtro?.chacraId) {
            qb.andWhere('v.chacra_id = :chacraId', { chacraId: filtro.chacraId });
        }

        if (filtro?.loteId) {
            qb.andWhere('v.lote_id = :loteId', { loteId: filtro.loteId });
        }

        qb.orderBy('e.creado_en', 'DESC').skip(desplazamiento).take(limite);

        const [elementos, total] = await qb.getManyAndCount();

        return {
            elementos: elementos.map((elem) => MapeadorEjecucionLaborTypeOrm.aDominio(elem)),
            total,
            limite,
            desplazamiento,
        };
    }
}
