import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Observacion } from '../../dominio/agregados/observacion';
import { RepositorioObservaciones } from '../../dominio/repositorios/repositorio-observaciones';
import { ObservacionTypeOrmEntity } from './observacion.typeorm-entity';
import { EvidenciaObservacionTypeOrmEntity } from './evidencia-observacion.typeorm-entity';
import { SeguimientoSanitarioTypeOrmEntity } from './seguimiento-sanitario.typeorm-entity';
import {
    MapeadorObservacionTypeOrm,
    MapeadorEvidenciaObservacionTypeOrm,
    MapeadorSeguimientoSanitarioTypeOrm,
} from './mapeadores';

@Injectable()
export class RepositorioObservacionesTypeOrm implements RepositorioObservaciones {
    private readonly obsRepo: Repository<ObservacionTypeOrmEntity>;
    private readonly evRepo: Repository<EvidenciaObservacionTypeOrmEntity>;
    private readonly segRepo: Repository<SeguimientoSanitarioTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.obsRepo = this.dataSource.getRepository(ObservacionTypeOrmEntity);
        this.evRepo = this.dataSource.getRepository(EvidenciaObservacionTypeOrmEntity);
        this.segRepo = this.dataSource.getRepository(SeguimientoSanitarioTypeOrmEntity);
    }

    async guardar(observacion: Observacion): Promise<void> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const obsEntity = MapeadorObservacionTypeOrm.aPersistencia(observacion);
            await queryRunner.manager.save(ObservacionTypeOrmEntity, obsEntity);

            // Guardar evidencias
            for (const ev of observacion.evidencias) {
                const evEntity = MapeadorEvidenciaObservacionTypeOrm.aPersistencia(ev);
                await queryRunner.manager.save(EvidenciaObservacionTypeOrmEntity, evEntity);
            }

            // Guardar seguimientos
            for (const seg of observacion.seguimientos) {
                const segEntity = MapeadorSeguimientoSanitarioTypeOrm.aPersistencia(seg, observacion.empresaId);
                await queryRunner.manager.save(SeguimientoSanitarioTypeOrmEntity, segEntity);
            }

            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async obtenerPorId(id: string, empresaId: string): Promise<Observacion | null> {
        const obsEntity = await this.obsRepo.findOne({
            where: { id, empresaId },
        });

        if (!obsEntity) {
            return null;
        }

        const evEntities = await this.evRepo.find({
            where: { observacionId: id, empresaId },
            order: { vinculadoEn: 'ASC' },
        });

        const segEntities = await this.segRepo.find({
            where: { observacionId: id, empresaId },
            order: { fechaHora: 'ASC' },
        });

        return MapeadorObservacionTypeOrm.aDominio(obsEntity, evEntities, segEntities);
    }
}
