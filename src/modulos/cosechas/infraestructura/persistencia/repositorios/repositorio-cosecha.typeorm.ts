import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Cosecha } from '../../../dominio/agregados/cosecha';
import { RepositorioCosechaPuerto } from '../../../aplicacion/puertos/repositorio-cosecha.puerto';
import { CosechaTypeOrmEntity } from '../entidades/cosecha.typeorm-entity';
import { LineaCosechaTypeOrmEntity } from '../entidades/linea-cosecha.typeorm-entity';
import { PesajeCosechaTypeOrmEntity } from '../entidades/pesaje-cosecha.typeorm-entity';
import { CosechaTypeOrmMapeador } from '../mapeadores/cosecha.typeorm-mapeador';

@Injectable()
export class RepositorioCosechaTypeOrm implements RepositorioCosechaPuerto {
    private readonly cosechaRepo: Repository<CosechaTypeOrmEntity>;
    private readonly lineaRepo: Repository<LineaCosechaTypeOrmEntity>;
    private readonly pesajeRepo: Repository<PesajeCosechaTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.cosechaRepo = this.dataSource.getRepository(CosechaTypeOrmEntity);
        this.lineaRepo = this.dataSource.getRepository(LineaCosechaTypeOrmEntity);
        this.pesajeRepo = this.dataSource.getRepository(PesajeCosechaTypeOrmEntity);
    }

    async guardar(cosecha: Cosecha): Promise<void> {
        const orm = CosechaTypeOrmMapeador.aOrm(cosecha);
        await this.cosechaRepo.save(orm);
        if (orm.lineas && orm.lineas.length > 0) {
            await this.lineaRepo.save(orm.lineas);
        }
        if (orm.pesajes && orm.pesajes.length > 0) {
            await this.pesajeRepo.save(orm.pesajes);
        }
    }

    async buscarPorId(id: string): Promise<Cosecha | null> {
        const entidad = await this.cosechaRepo.findOne({
            where: { id },
            relations: { lineas: true, pesajes: true },
        });
        if (!entidad) return null;
        return CosechaTypeOrmMapeador.aDominio(entidad);
    }

    async buscarPorIdYEmpresa(id: string, empresaId: string): Promise<Cosecha | null> {
        const entidad = await this.cosechaRepo.findOne({
            where: { id, empresaId },
            relations: { lineas: true, pesajes: true },
        });
        if (!entidad) return null;
        return CosechaTypeOrmMapeador.aDominio(entidad);
    }

    async buscarPorLineaId(lineaId: string, empresaId: string): Promise<Cosecha | null> {
        const linea = await this.lineaRepo.findOne({
            where: { id: lineaId },
        });
        if (!linea) return null;
        return this.buscarPorIdYEmpresa(linea.cosechaId, empresaId);
    }
}
