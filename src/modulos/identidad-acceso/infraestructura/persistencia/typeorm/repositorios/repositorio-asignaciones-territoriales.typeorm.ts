import { Repository } from 'typeorm';
import { RepositorioAsignacionesTerritoriales } from '../../../../dominio/repositorios/repositorio-asignaciones-territoriales';
import { AsignacionTerritorialCapataz } from '../../../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { AsignacionTerritorialCapatazTypeOrmEntity } from '../entidades/asignacion-territorial-capataz.typeorm-entity';
import { MapeadorAsignacionTerritorialTypeOrm } from '../mapeadores/mapeador-asignacion-territorial.typeorm';

export class RepositorioAsignacionesTerritorialesTypeOrm implements RepositorioAsignacionesTerritoriales {
    constructor(private readonly repository: Repository<AsignacionTerritorialCapatazTypeOrmEntity>) {}

    async guardar(asignacion: AsignacionTerritorialCapataz): Promise<void> {
        const entity = MapeadorAsignacionTerritorialTypeOrm.aPersistencia(asignacion);
        await this.repository.save(entity);
    }

    async buscarPorId(id: string, empresaId: string): Promise<AsignacionTerritorialCapataz | null> {
        const entity = await this.repository.findOne({
            where: { id, empresaId },
        });

        if (!entity) {
            return null;
        }

        return MapeadorAsignacionTerritorialTypeOrm.aDominio(entity);
    }

    async buscarPorCuentaYChacra(
        cuentaEmpresaId: string,
        chacraId: string,
        empresaId: string,
    ): Promise<AsignacionTerritorialCapataz | null> {
        const entity = await this.repository.findOne({
            where: { cuentaEmpresaId, chacraId, empresaId },
        });

        if (!entity) {
            return null;
        }

        return MapeadorAsignacionTerritorialTypeOrm.aDominio(entity);
    }
}
