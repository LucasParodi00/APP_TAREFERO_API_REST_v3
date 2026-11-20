import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { CoordinadorAccesoEmpleado, ResultadoHabilitarAcceso } from '../puertos';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorEmpleadoNoEncontrado,
    ErrorAccesoEmpleadoInvalido,
} from '../../dominio/errores';

export interface HabilitarAccesoEmpleadoComando {
    id: string;
    rol: string;
    correo: string;
}

export class HabilitarAccesoEmpleadoCasoDeUso {
    constructor(
        private readonly repositorio: RepositorioEmpleados,
        private readonly coordinadorAcceso: CoordinadorAccesoEmpleado,
    ) {}

    async ejecutar(comando: HabilitarAccesoEmpleadoComando, contexto: ContextoSolicitud): Promise<ResultadoHabilitarAcceso> {
        if (!contexto?.permisos?.includes('PER-UC-002') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-002 para habilitar acceso de empleados.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const empleadoUuid = new IdentificadorUuid(comando.id);

        const empleado = await this.repositorio.buscarPorId(empresaUuid, empleadoUuid);
        if (!empleado) {
            throw new ErrorEmpleadoNoEncontrado(comando.id);
        }

        // PER-BR-007: Exige ficha de Empleado ACTIVO
        if (!empleado.estaActivo()) {
            throw new ErrorAccesoEmpleadoInvalido('Solo se puede habilitar acceso a un Empleado ACTIVO.');
        }

        return this.coordinadorAcceso.habilitarAcceso({
            empresaId: contexto.empresaId,
            empleadoId: empleado.id.valor,
            rol: comando.rol,
            correo: comando.correo,
        });
    }
}
