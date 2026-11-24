import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { Implantacion } from '../../../../dominio/agregados/implantacion';
import { EstadoImplantacion } from '../../../../dominio/enumeraciones';
import { RepositorioImplantaciones } from '../../../../dominio/repositorios/repositorio-implantaciones';
import { ImplantacionTypeOrmEntity } from '../entidades/implantacion.typeorm-entity';
import { MapeadorImplantacionTypeOrm } from '../mapeadores/mapeador-implantacion.typeorm';

export class RepositorioImplantacionesTypeOrm implements RepositorioImplantaciones {
    constructor(private readonly repo: Repository<ImplantacionTypeOrmEntity>) {}

    public async guardar(implantacion: Implantacion): Promise<void> {
        const entity = MapeadorImplantacionTypeOrm.aPersistencia(implantacion);
        await this.repo.save(entity);
    }

    public async buscarPorId(id: IdentificadorUuid): Promise<Implantacion | null> {
        const entity = await this.repo.findOne({ where: { id: id.valor } });
        return entity ? MapeadorImplantacionTypeOrm.aDominio(entity) : null;
    }

    public async buscarPorIdYEmpresa(id: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Implantacion | null> {
        const entity = await this.repo.findOne({
            where: { id: id.valor, empresaId: empresaId.valor },
        });
        return entity ? MapeadorImplantacionTypeOrm.aDominio(entity) : null;
    }

    public async listarActivasPorLote(loteId: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Implantacion[]> {
        const entities = await this.repo.find({
            where: {
                loteId: loteId.valor,
                empresaId: empresaId.valor,
                estado: EstadoImplantacion.ACTIVA,
            },
        });
        return entities.map((e) => MapeadorImplantacionTypeOrm.aDominio(e));
    }

    public async buscarActivaPorSector(
        loteId: IdentificadorUuid,
        sectorNormalizado: string,
        empresaId: IdentificadorUuid,
    ): Promise<Implantacion | null> {
        const entity = await this.repo.findOne({
            where: {
                loteId: loteId.valor,
                empresaId: empresaId.valor,
                sectorNormalizado,
                estado: EstadoImplantacion.ACTIVA,
            },
        });
        return entity ? MapeadorImplantacionTypeOrm.aDominio(entity) : null;
    }
}
