import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { HabilitacionCultivoEmpresa } from '../../../../dominio/agregados/habilitacion-cultivo-empresa';
import { RepositorioHabilitacionesCultivo } from '../../../../dominio/repositorios/repositorio-habilitaciones-cultivo';
import { HabilitacionCultivoEmpresaTypeOrmEntity } from '../entidades/habilitacion-cultivo-empresa.typeorm-entity';
import { MapeadorHabilitacionesTypeOrm } from '../mapeadores/mapeador-habilitaciones.typeorm';

export class RepositorioHabilitacionesCultivoTypeOrm implements RepositorioHabilitacionesCultivo {
    constructor(private readonly repo: Repository<HabilitacionCultivoEmpresaTypeOrmEntity>) {}

    public async guardar(habilitacion: HabilitacionCultivoEmpresa): Promise<void> {
        const entity = MapeadorHabilitacionesTypeOrm.aPersistenciaCultivo(habilitacion);
        await this.repo.save(entity);
    }

    public async buscarPorId(id: IdentificadorUuid): Promise<HabilitacionCultivoEmpresa | null> {
        const entity = await this.repo.findOne({ where: { id: id.valor } });
        return entity ? MapeadorHabilitacionesTypeOrm.aDominioCultivo(entity) : null;
    }

    public async buscarPorEmpresaYCultivo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
    ): Promise<HabilitacionCultivoEmpresa | null> {
        const entity = await this.repo.findOne({
            where: { empresaId: empresaId.valor, cultivoId: cultivoId.valor },
        });
        return entity ? MapeadorHabilitacionesTypeOrm.aDominioCultivo(entity) : null;
    }
}
