import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { EntregaCosecha } from '../../../dominio/agregados/entrega-cosecha';
import { RepositorioEntregaPuerto } from '../../../aplicacion/puertos/repositorio-entrega.puerto';
import { EntregaCosechaTypeOrmEntity } from '../entidades/entrega-cosecha.typeorm-entity';
import { LineaEntregaTypeOrmEntity } from '../entidades/linea-entrega.typeorm-entity';
import { RecepcionConciliacionTypeOrmEntity } from '../entidades/recepcion-conciliacion.typeorm-entity';
import { EntregaCosechaTypeOrmMapeador } from '../mapeadores/entrega-cosecha.typeorm-mapeador';

@Injectable()
export class RepositorioEntregaTypeOrm implements RepositorioEntregaPuerto {
    private readonly entregaRepo: Repository<EntregaCosechaTypeOrmEntity>;
    private readonly lineaRepo: Repository<LineaEntregaTypeOrmEntity>;
    private readonly recepcionRepo: Repository<RecepcionConciliacionTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.entregaRepo = this.dataSource.getRepository(EntregaCosechaTypeOrmEntity);
        this.lineaRepo = this.dataSource.getRepository(LineaEntregaTypeOrmEntity);
        this.recepcionRepo = this.dataSource.getRepository(RecepcionConciliacionTypeOrmEntity);
    }

    async guardar(entrega: EntregaCosecha): Promise<void> {
        const orm = EntregaCosechaTypeOrmMapeador.aOrm(entrega);
        await this.entregaRepo.save(orm);
        if (orm.lineas && orm.lineas.length > 0) {
            await this.lineaRepo.save(orm.lineas);
        }
        if (orm.recepcion) {
            await this.recepcionRepo.save(orm.recepcion);
        }
    }

    async buscarPorId(id: string): Promise<EntregaCosecha | null> {
        const entidad = await this.entregaRepo.findOne({
            where: { id },
            relations: { lineas: true, recepcion: true },
        });
        if (!entidad) return null;
        return EntregaCosechaTypeOrmMapeador.aDominio(entidad);
    }

    async buscarPorIdYEmpresa(id: string, empresaId: string): Promise<EntregaCosecha | null> {
        const entidad = await this.entregaRepo.findOne({
            where: { id, empresaId },
            relations: { lineas: true, recepcion: true },
        });
        if (!entidad) return null;
        return EntregaCosechaTypeOrmMapeador.aDominio(entidad);
    }
}
