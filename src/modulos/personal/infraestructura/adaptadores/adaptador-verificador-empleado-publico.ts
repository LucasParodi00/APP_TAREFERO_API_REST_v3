import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoEmpleado } from '../../dominio/enumeraciones';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { VerificadorEmpleadoPublico, EmpleadoPublicoLectura } from '../../aplicacion/puertos';

export class AdaptadorVerificadorEmpleadoPublico implements VerificadorEmpleadoPublico {
    constructor(private readonly repoEmpleados: RepositorioEmpleados) {}

    async verificarEmpleadoActivo(empresaId: string, empleadoId: string): Promise<boolean> {
        try {
            const empUuid = new IdentificadorUuid(empresaId);
            const emplUuid = new IdentificadorUuid(empleadoId);
            const empleado = await this.repoEmpleados.buscarPorId(empUuid, emplUuid);

            if (!empleado) {
                return false;
            }

            return empleado.estado === EstadoEmpleado.ACTIVO;
        } catch {
            return false;
        }
    }

    async obtenerEmpleadoPublico(empresaId: string, empleadoId: string): Promise<EmpleadoPublicoLectura | null> {
        try {
            const empUuid = new IdentificadorUuid(empresaId);
            const emplUuid = new IdentificadorUuid(empleadoId);
            const empleado = await this.repoEmpleados.buscarPorId(empUuid, emplUuid);

            if (!empleado) {
                return null;
            }

            return {
                id: empleado.id.valor,
                empresaId: empleado.empresaId.valor,
                nombre: empleado.nombre.valor,
                apellido: empleado.apellido.valor,
                documento: `${empleado.documento.tipo} ${empleado.documento.numero}`,
                estado: empleado.estado,
            };
        } catch {
            return null;
        }
    }
}
