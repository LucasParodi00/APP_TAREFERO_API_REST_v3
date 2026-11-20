import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { CoordinadorAccesoEmpleado } from '../puertos';
import { ErrorAccesoDenegado, ErrorTenantInvalido, ErrorEmpleadoNoEncontrado } from '../../dominio/errores';

export class RevocarAccesoEmpleadoCasoDeUso {
    constructor(
        private readonly repositorio: RepositorioEmpleados,
        private readonly coordinadorAcceso: CoordinadorAccesoEmpleado,
    ) {}

    async ejecutar(id: string, contexto: ContextoSolicitud): Promise<void> {
        if (!contexto?.permisos?.includes('PER-UC-002') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-002 para revocar acceso de empleados.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const empleadoUuid = new IdentificadorUuid(id);

        const empleado = await this.repositorio.buscarPorId(empresaUuid, empleadoUuid);
        if (!empleado) {
            throw new ErrorEmpleadoNoEncontrado(id);
        }

        await this.coordinadorAcceso.revocarAcceso({
            empresaId: contexto.empresaId,
            empleadoId: empleado.id.valor,
        });
    }
}
