import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { TipoDocumento, EstadoEmpleado } from '../../dominio/enumeraciones';
import { Empleado } from '../../dominio/agregados/empleado';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { EmpleadoTypeOrmEntity } from './empleado.typeorm-entity';
import { MapeadorEmpleadoTypeOrm } from './mapeador-empleado.typeorm';

export class RepositorioEmpleadosTypeOrm implements RepositorioEmpleados {
    constructor(private readonly repo: Repository<EmpleadoTypeOrmEntity>) {}

    async guardar(empleado: Empleado): Promise<void> {
        const entity = MapeadorEmpleadoTypeOrm.aPersistencia(empleado);
        await this.repo.save(entity);
    }

    async buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Empleado | null> {
        const entity = await this.repo.findOne({
            where: { id: id.valor, empresaId: empresaId.valor },
            relations: { periodosLaborales: true, contactosEmergencia: true, licencias: true },
        });

        if (!entity) {
            return null;
        }

        return MapeadorEmpleadoTypeOrm.aDominio(entity);
    }

    async buscarPorDocumento(empresaId: IdentificadorUuid, tipo: TipoDocumento, numero: string): Promise<Empleado | null> {
        const entity = await this.repo.findOne({
            where: { empresaId: empresaId.valor, tipoDocumento: tipo, numeroDocumento: numero },
            relations: { periodosLaborales: true, contactosEmergencia: true, licencias: true },
        });

        if (!entity) {
            return null;
        }

        return MapeadorEmpleadoTypeOrm.aDominio(entity);
    }

    async contarActivos(empresaId: IdentificadorUuid): Promise<number> {
        return this.repo.count({
            where: { empresaId: empresaId.valor, estado: EstadoEmpleado.ACTIVO },
        });
    }
}
