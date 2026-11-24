import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { HabilitacionVariedadEmpresa } from '../../../../dominio/agregados/habilitacion-variedad-empresa';
import { RepositorioHabilitacionesVariedad } from '../../../../dominio/repositorios/repositorio-habilitaciones-variedad';
import { HabilitacionVariedadEmpresaTypeOrmEntity } from '../entidades/habilitacion-variedad-empresa.typeorm-entity';
import { MapeadorHabilitacionesTypeOrm } from '../mapeadores/mapeador-habilitaciones.typeorm';

export class RepositorioHabilitacionesVariedadTypeOrm implements RepositorioHabilitacionesVariedad {
    constructor(private readonly repo: Repository<HabilitacionVariedadEmpresaTypeOrmEntity>) {}

    public async guardar(habilitacion: HabilitacionVariedadEmpresa): Promise<void> {
        const entity = MapeadorHabilitacionesTypeOrm.aPersistenciaVariedad(habilitacion);
        await this.repo.save(entity);
    }

    public async buscarPorId(id: IdentificadorUuid): Promise<HabilitacionVariedadEmpresa | null> {
        const entity = await this.repo.findOne({ where: { id: id.valor } });
        return entity ? MapeadorHabilitacionesTypeOrm.aDominioVariedad(entity) : null;
    }

    public async buscarPorEmpresaYVariedad(
        empresaId: IdentificadorUuid,
        variedadId: IdentificadorUuid,
    ): Promise<HabilitacionVariedadEmpresa | null> {
        const entity = await this.repo.findOne({
            where: { empresaId: empresaId.valor, variedadId: variedadId.valor },
        });
        return entity ? MapeadorHabilitacionesTypeOrm.aDominioVariedad(entity) : null;
    }
}
