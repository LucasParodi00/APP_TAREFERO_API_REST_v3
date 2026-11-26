import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import type { ConsultaHistorialFenologicoPuerto } from '../../aplicacion/puertos';
import type { EvolucionFenologicaLectura, PeriodoFenologicoLectura } from '../../aplicacion/modelos-lectura';
import { PeriodoFenologicoTypeOrmEntity } from './periodo-fenologico.typeorm-entity';

@Injectable()
export class ConsultaHistorialFenologicoTypeOrm implements ConsultaHistorialFenologicoPuerto {
    private readonly repo: Repository<PeriodoFenologicoTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(PeriodoFenologicoTypeOrmEntity);
    }

    async consultarEvolucion(empresaId: string, implantacionId: string): Promise<EvolucionFenologicaLectura> {
        const entities = await this.repo.find({
            where: { empresaId, implantacionId },
            order: { fechaInicio: 'ASC' },
        });

        const periodos: PeriodoFenologicoLectura[] = entities.map((e) => ({
            id: e.id,
            implantacionId: e.implantacionId,
            estadoFenologicoId: e.estadoFenologicoId,
            fechaInicio: e.fechaInicio,
            fechaFin: e.fechaFin,
            nota: e.nota,
            evaluacion: e.evaluacion,
            version: e.version,
            esVigente: e.fechaFin === null,
            creadoEn: e.creadoEn,
        }));

        const periodoVigente = periodos.find((p) => p.esVigente) || null;

        return {
            implantacionId,
            periodoVigente,
            periodos,
        };
    }

    async consultarPorId(empresaId: string, id: string): Promise<PeriodoFenologicoLectura | null> {
        const e = await this.repo.findOne({
            where: { id, empresaId },
        });
        if (!e) {
            return null;
        }

        return {
            id: e.id,
            implantacionId: e.implantacionId,
            estadoFenologicoId: e.estadoFenologicoId,
            fechaInicio: e.fechaInicio,
            fechaFin: e.fechaFin,
            nota: e.nota,
            evaluacion: e.evaluacion,
            version: e.version,
            esVigente: e.fechaFin === null,
            creadoEn: e.creadoEn,
        };
    }
}
