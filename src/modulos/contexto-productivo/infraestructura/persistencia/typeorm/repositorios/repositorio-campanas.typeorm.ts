import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { Campana } from '../../../../dominio/agregados/campana';
import { RepositorioCampanas } from '../../../../dominio/repositorios/repositorio-campanas';
import { CampanaTypeOrmEntity } from '../entidades/campana.typeorm-entity';
import { MapeadorCampanaTypeOrm } from '../mapeadores/mapeador-campana.typeorm';

export class RepositorioCampanasTypeOrm implements RepositorioCampanas {
    constructor(private readonly repo: Repository<CampanaTypeOrmEntity>) {}

    public async guardar(campana: Campana): Promise<void> {
        const entity = MapeadorCampanaTypeOrm.aPersistencia(campana);
        await this.repo.save(entity);
    }

    public async buscarPorId(id: IdentificadorUuid): Promise<Campana | null> {
        const entity = await this.repo.findOne({
            where: { id: id.valor },
            relations: { alcances: true, ciclos: true },
        });
        return entity ? MapeadorCampanaTypeOrm.aDominio(entity) : null;
    }

    public async buscarPorIdYEmpresa(id: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Campana | null> {
        const entity = await this.repo.findOne({
            where: { id: id.valor, empresaId: empresaId.valor },
            relations: { alcances: true, ciclos: true },
        });
        return entity ? MapeadorCampanaTypeOrm.aDominio(entity) : null;
    }

    public async existeNombreEnEmpresa(
        nombreNormalizado: string,
        empresaId: IdentificadorUuid,
        excluirId?: IdentificadorUuid,
    ): Promise<boolean> {
        const query = this.repo
            .createQueryBuilder('c')
            .where('c.empresa_id = :empresaId', { empresaId: empresaId.valor })
            .andWhere('LOWER(TRIM(c.nombre)) = LOWER(TRIM(:nombre))', {
                nombre: nombreNormalizado,
            });

        if (excluirId) {
            query.andWhere('c.id != :excluirId', { excluirId: excluirId.valor });
        }

        const count = await query.getCount();
        return count > 0;
    }
}
