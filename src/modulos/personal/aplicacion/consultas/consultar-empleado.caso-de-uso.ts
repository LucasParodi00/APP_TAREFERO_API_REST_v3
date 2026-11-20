import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ConsultaEmpleados } from '../puertos';
import { ErrorAccesoDenegado, ErrorTenantInvalido, ErrorEmpleadoNoEncontrado } from '../../dominio/errores';
import { EmpleadoDetalleLectura } from '../modelos-lectura';

export class ConsultarEmpleadoCasoDeUso {
    constructor(private readonly consultaEmpleados: ConsultaEmpleados) {}

    async ejecutar(id: string, contexto: ContextoSolicitud): Promise<EmpleadoDetalleLectura> {
        if (!contexto?.permisos?.includes('PER-UC-001') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-001 para consultar empleados.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const detalle = await this.consultaEmpleados.buscarDetallePorId(contexto.empresaId, id);
        if (!detalle) {
            throw new ErrorEmpleadoNoEncontrado(id);
        }

        return detalle;
    }
}
