import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import type { ConsultaSeguimientosSanitariosPuerto } from '../../aplicacion/puertos';
import type { SeguimientoSanitarioLectura } from '../../aplicacion/modelos-lectura';
import { SeguimientoSanitarioTypeOrmEntity } from './seguimiento-sanitario.typeorm-entity';

@Injectable()
export class ConsultaSeguimientosSanitariosTypeOrm implements ConsultaSeguimientosSanitariosPuerto {
    private readonly repo: Repository<SeguimientoSanitarioTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(SeguimientoSanitarioTypeOrmEntity);
    }

    async listarPorObservacion(empresaId: string, observacionId: string): Promise<SeguimientoSanitarioLectura[]> {
        const entities = await this.repo.find({
            where: { empresaId, observacionId },
            order: { fechaHora: 'ASC' },
        });

        return entities.map((e) => ({
            id: e.id,
            observacionId: e.observacionId,
            fechaHora: e.fechaHora,
            evaluacion: e.evaluacion,
            evolucion: e.evolucion,
            registradoPorCuentaId: e.registradoPorCuentaId,
            archivoIds: e.archivoIds || [],
            creadoEn: e.creadoEn,
        }));
    }
}
