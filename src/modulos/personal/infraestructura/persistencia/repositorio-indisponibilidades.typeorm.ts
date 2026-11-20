import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { Indisponibilidad } from '../../dominio/agregados/indisponibilidad';
import { RepositorioIndisponibilidades } from '../../dominio/repositorios';
import { IndisponibilidadTypeOrmEntity } from './indisponibilidad.typeorm-entity';
import { MapeadorNovedadesTypeOrm } from './mapeador-novedades.typeorm';

export class RepositorioIndisponibilidadesTypeOrm implements RepositorioIndisponibilidades {
    constructor(private readonly repo: Repository<IndisponibilidadTypeOrmEntity>) {}

    async guardar(indisponibilidad: Indisponibilidad): Promise<void> {
        const entity = MapeadorNovedadesTypeOrm.indisponibilidadAPersistencia(indisponibilidad);
        await this.repo.save(entity);
    }

    async buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Indisponibilidad | null> {
        const entity = await this.repo.findOne({
            where: { id: id.valor, empresaId: empresaId.valor },
        });

        if (!entity) {
            return null;
        }

        return MapeadorNovedadesTypeOrm.indisponibilidadADominio(entity);
    }
}
