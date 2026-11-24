import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { EstadoFenologico } from '../../../../dominio/agregados/estado-fenologico';
import { CodigoEstadoFenologico, OrdenEstadoFenologico } from '../../../../dominio/objetos-valor';
import { RepositorioEstadosFenologicos } from '../../../../dominio/repositorios/repositorio-estados-fenologicos';
import { EstadoFenologicoTypeOrmEntity } from '../entidades/estado-fenologico.typeorm-entity';
import { MapeadorEstadoFenologicoTypeOrm } from '../mapeadores/mapeador-estado-fenologico.typeorm';

export class RepositorioEstadosFenologicosTypeOrm implements RepositorioEstadosFenologicos {
    constructor(private readonly repo: Repository<EstadoFenologicoTypeOrmEntity>) {}

    public async guardar(estado: EstadoFenologico): Promise<void> {
        const entity = MapeadorEstadoFenologicoTypeOrm.aPersistencia(estado);
        await this.repo.save(entity);
    }

    public async guardarMuchos(estados: EstadoFenologico[]): Promise<void> {
        const entities = estados.map((e) => MapeadorEstadoFenologicoTypeOrm.aPersistencia(e));
        await this.repo.save(entities);
    }

    public async buscarPorId(id: IdentificadorUuid): Promise<EstadoFenologico | null> {
        const entity = await this.repo.findOne({ where: { id: id.valor } });
        return entity ? MapeadorEstadoFenologicoTypeOrm.aDominio(entity) : null;
    }

    public async buscarPorEmpresaYCultivo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
    ): Promise<EstadoFenologico[]> {
        const entities = await this.repo.find({
            where: { empresaId: empresaId.valor, cultivoId: cultivoId.valor },
            order: { orden: 'ASC' },
        });
        return entities.map((e) => MapeadorEstadoFenologicoTypeOrm.aDominio(e));
    }

    public async buscarPorCodigo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
        codigo: CodigoEstadoFenologico,
    ): Promise<EstadoFenologico | null> {
        const entity = await this.repo.findOne({
            where: {
                empresaId: empresaId.valor,
                cultivoId: cultivoId.valor,
                codigo: codigo.valor,
            },
        });
        return entity ? MapeadorEstadoFenologicoTypeOrm.aDominio(entity) : null;
    }

    public async buscarPorOrden(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
        orden: OrdenEstadoFenologico,
    ): Promise<EstadoFenologico | null> {
        const entity = await this.repo.findOne({
            where: {
                empresaId: empresaId.valor,
                cultivoId: cultivoId.valor,
                orden: orden.valor,
            },
        });
        return entity ? MapeadorEstadoFenologicoTypeOrm.aDominio(entity) : null;
    }
}
