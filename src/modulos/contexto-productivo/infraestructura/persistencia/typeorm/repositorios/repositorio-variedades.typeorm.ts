import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { Variedad } from '../../../../dominio/agregados/variedad';
import { CodigoVariedad } from '../../../../dominio/objetos-valor/codigo-variedad.vo';
import { RepositorioVariedades } from '../../../../dominio/repositorios/repositorio-variedades';
import { VariedadTypeOrmEntity } from '../entidades/variedad.typeorm-entity';
import { MapeadorVariedadTypeOrm } from '../mapeadores/mapeador-variedad.typeorm';

export class RepositorioVariedadesTypeOrm implements RepositorioVariedades {
    constructor(private readonly repo: Repository<VariedadTypeOrmEntity>) {}

    public async guardar(variedad: Variedad): Promise<void> {
        const entity = MapeadorVariedadTypeOrm.aPersistencia(variedad);
        await this.repo.save(entity);
    }

    public async buscarPorId(id: IdentificadorUuid): Promise<Variedad | null> {
        const entity = await this.repo.findOne({ where: { id: id.valor } });
        return entity ? MapeadorVariedadTypeOrm.aDominio(entity) : null;
    }

    public async buscarPorCodigo(cultivoId: IdentificadorUuid, codigo: CodigoVariedad): Promise<Variedad | null> {
        const entity = await this.repo.findOne({
            where: { cultivoId: cultivoId.valor, codigo: codigo.valor },
        });
        return entity ? MapeadorVariedadTypeOrm.aDominio(entity) : null;
    }

    public async buscarPorNombreNormalizado(cultivoId: IdentificadorUuid, nombreNormalizado: string): Promise<Variedad | null> {
        const entity = await this.repo.findOne({
            where: { cultivoId: cultivoId.valor, nombreNormalizado },
        });
        return entity ? MapeadorVariedadTypeOrm.aDominio(entity) : null;
    }

    public async tieneReferenciasHistoricas(id: IdentificadorUuid): Promise<boolean> {
        // Verifica si tiene habilitaciones de variedad asociadas
        const query = this.repo.manager
            .createQueryBuilder()
            .select('1')
            .from('habilitaciones_variedades_empresa', 'h')
            .where('h.variedad_id = :id', { id: id.valor })
            .limit(1);

        const res = await query.getRawOne<Record<string, unknown>>();
        return res !== null && res !== undefined;
    }
}
