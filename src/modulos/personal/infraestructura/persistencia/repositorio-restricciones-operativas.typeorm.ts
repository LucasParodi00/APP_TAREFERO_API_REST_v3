import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { RestriccionOperativa } from '../../dominio/agregados/restriccion-operativa';
import { RepositorioRestriccionesOperativas } from '../../dominio/repositorios';
import { RestriccionOperativaTypeOrmEntity } from './restriccion-operativa.typeorm-entity';
import { MapeadorNovedadesTypeOrm } from './mapeador-novedades.typeorm';

export class RepositorioRestriccionesOperativasTypeOrm implements RepositorioRestriccionesOperativas {
    constructor(private readonly repo: Repository<RestriccionOperativaTypeOrmEntity>) {}

    async guardar(restriccion: RestriccionOperativa): Promise<void> {
        const entity = MapeadorNovedadesTypeOrm.restriccionAPersistencia(restriccion);
        await this.repo.save(entity);
    }

    async buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<RestriccionOperativa | null> {
        const entity = await this.repo.findOne({
            where: { id: id.valor, empresaId: empresaId.valor },
        });

        if (!entity) {
            return null;
        }

        return MapeadorNovedadesTypeOrm.restriccionADominio(entity);
    }
}
