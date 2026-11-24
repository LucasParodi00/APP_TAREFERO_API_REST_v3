import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { Cultivo } from '../../../../dominio/agregados/cultivo';
import { CodigoCultivo } from '../../../../dominio/objetos-valor/codigo-cultivo.vo';
import { RepositorioCultivos } from '../../../../dominio/repositorios/repositorio-cultivos';
import { CultivoTypeOrmEntity } from '../entidades/cultivo.typeorm-entity';
import { MapeadorCultivoTypeOrm } from '../mapeadores/mapeador-cultivo.typeorm';

export class RepositorioCultivosTypeOrm implements RepositorioCultivos {
    constructor(private readonly repo: Repository<CultivoTypeOrmEntity>) {}

    public async guardar(cultivo: Cultivo): Promise<void> {
        const entity = MapeadorCultivoTypeOrm.aPersistencia(cultivo);
        await this.repo.save(entity);
    }

    public async buscarPorId(id: IdentificadorUuid): Promise<Cultivo | null> {
        const entity = await this.repo.findOne({ where: { id: id.valor } });
        return entity ? MapeadorCultivoTypeOrm.aDominio(entity) : null;
    }

    public async buscarPorCodigo(codigo: CodigoCultivo): Promise<Cultivo | null> {
        const entity = await this.repo.findOne({ where: { codigo: codigo.valor } });
        return entity ? MapeadorCultivoTypeOrm.aDominio(entity) : null;
    }

    public async buscarPorNombreNormalizado(nombreNormalizado: string): Promise<Cultivo | null> {
        const entity = await this.repo.findOne({ where: { nombreNormalizado } });
        return entity ? MapeadorCultivoTypeOrm.aDominio(entity) : null;
    }

    public async tieneReferenciasHistoricas(id: IdentificadorUuid): Promise<boolean> {
        // Verifica si tiene variedades o perfiles asociados
        const query = this.repo.manager
            .createQueryBuilder()
            .select('1')
            .from('variedades', 'v')
            .where('v.cultivo_id = :id', { id: id.valor })
            .limit(1);

        const res = await query.getRawOne<Record<string, unknown>>();
        return res !== null && res !== undefined;
    }
}
