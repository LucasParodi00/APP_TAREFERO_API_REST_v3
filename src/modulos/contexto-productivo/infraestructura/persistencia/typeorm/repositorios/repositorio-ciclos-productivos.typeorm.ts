import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { CicloProductivo } from '../../../../dominio/entidades/ciclo-productivo';
import { EstadoCicloProductivo } from '../../../../dominio/enumeraciones';
import { RepositorioCiclosProductivos } from '../../../../dominio/repositorios/repositorio-ciclos-productivos';
import { CicloProductivoTypeOrmEntity } from '../entidades/ciclo-productivo.typeorm-entity';
import { MapeadorCicloProductivoTypeOrm } from '../mapeadores/mapeador-ciclo-productivo.typeorm';

export class RepositorioCiclosProductivosTypeOrm implements RepositorioCiclosProductivos {
    constructor(private readonly repo: Repository<CicloProductivoTypeOrmEntity>) {}

    public async guardar(ciclo: CicloProductivo): Promise<void> {
        const entity = MapeadorCicloProductivoTypeOrm.aPersistencia(ciclo);
        await this.repo.save(entity);
    }

    public async buscarPorId(id: IdentificadorUuid): Promise<CicloProductivo | null> {
        const entity = await this.repo.findOne({ where: { id: id.valor } });
        return entity ? MapeadorCicloProductivoTypeOrm.aDominio(entity) : null;
    }

    public async buscarActivoPorImplantacion(implantacionId: IdentificadorUuid): Promise<CicloProductivo | null> {
        const entity = await this.repo.findOne({
            where: {
                implantacionId: implantacionId.valor,
                estado: EstadoCicloProductivo.ACTIVO,
            },
        });
        return entity ? MapeadorCicloProductivoTypeOrm.aDominio(entity) : null;
    }

    public async listarPorCampana(campanaId: IdentificadorUuid): Promise<CicloProductivo[]> {
        const entities = await this.repo.find({
            where: { campanaId: campanaId.valor },
        });
        return entities.map((e) => MapeadorCicloProductivoTypeOrm.aDominio(e));
    }
}
