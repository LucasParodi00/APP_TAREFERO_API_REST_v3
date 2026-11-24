import { Repository } from 'typeorm';
import {
    ConsultaCiclosProductivos,
    CicloProductivoLectura,
} from '../../../../aplicacion/puertos/consulta-ciclos-productivos.puerto';
import { CicloProductivoTypeOrmEntity } from '../entidades/ciclo-productivo.typeorm-entity';

export class ConsultaCiclosProductivosTypeOrm implements ConsultaCiclosProductivos {
    constructor(private readonly repo: Repository<CicloProductivoTypeOrmEntity>) {}

    public async obtenerPorId(id: string): Promise<CicloProductivoLectura | null> {
        const entity = await this.repo.findOne({ where: { id } });
        return entity ? this.mapearLectura(entity) : null;
    }

    public async listarPorCampana(campanaId: string): Promise<CicloProductivoLectura[]> {
        const entities = await this.repo.find({
            where: { campanaId },
            order: { fechaInicio: 'ASC' },
        });

        return entities.map((e) => this.mapearLectura(e));
    }

    public async obtenerCicloActivoDeImplantacion(implantacionId: string): Promise<CicloProductivoLectura | null> {
        const entity = await this.repo.findOne({
            where: { implantacionId, estado: 'ACTIVO' },
        });

        return entity ? this.mapearLectura(entity) : null;
    }

    private mapearLectura(entity: CicloProductivoTypeOrmEntity): CicloProductivoLectura {
        return {
            id: entity.id,
            campanaId: entity.campanaId,
            implantacionId: entity.implantacionId,
            loteId: entity.loteId,
            estado: entity.estado,
            fechaInicio: entity.fechaInicio,
            fechaFin: entity.fechaFin,
            motivoFinalizacion: entity.motivoFinalizacion,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        };
    }
}
