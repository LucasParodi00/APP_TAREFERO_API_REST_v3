import { Repository } from 'typeorm';
import { RepositorioAsignacionesTerritoriales } from '../../../../dominio/repositorios/repositorio-asignaciones-territoriales';
import { AsignacionTerritorialCapataz } from '../../../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { AsignacionTerritorialCapatazTypeOrmEntity } from '../entidades/asignacion-territorial-capataz.typeorm-entity';
import { MapeadorAsignacionTerritorialTypeOrm } from '../mapeadores/mapeador-asignacion-territorial.typeorm';
import { UnidadTransaccionalTypeOrm } from '../../../../../../comun/infraestructura/persistencia/unidad-transaccional.typeorm';

export class RepositorioAsignacionesTerritorialesTypeOrm implements RepositorioAsignacionesTerritoriales {
    constructor(
        private readonly repository: Repository<AsignacionTerritorialCapatazTypeOrmEntity>,
        private readonly unidadTransaccional?: UnidadTransaccionalTypeOrm,
    ) {}

    private get repo(): Repository<AsignacionTerritorialCapatazTypeOrmEntity> {
        if (this.unidadTransaccional && this.unidadTransaccional.estaEnTransaccion()) {
            return this.unidadTransaccional
                .obtenerEntityManager()
                .getRepository(AsignacionTerritorialCapatazTypeOrmEntity);
        }
        return this.repository;
    }

    async guardar(asignacion: AsignacionTerritorialCapataz): Promise<void> {
        const entity = MapeadorAsignacionTerritorialTypeOrm.aPersistencia(asignacion);
        await this.repo.save(entity);
    }

    async buscarPorId(id: string, empresaId: string): Promise<AsignacionTerritorialCapataz | null> {
        const entity = await this.repo.findOne({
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
        const entity = await this.repo.findOne({
            where: { cuentaEmpresaId, chacraId, empresaId },
        });

        if (!entity) {
            return null;
        }

        return MapeadorAsignacionTerritorialTypeOrm.aDominio(entity);
    }
}
