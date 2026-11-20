import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { ConsultaNovedades } from '../puertos';
import { ErrorAccesoDenegado, ErrorTenantInvalido, ErrorEmpleadoNoEncontrado } from '../../dominio/errores';
import { RestriccionOperativaLectura, IndisponibilidadLectura } from '../modelos-lectura';

export interface ResultadoNovedadesEmpleado {
    restricciones: RestriccionOperativaLectura[];
    indisponibilidades: IndisponibilidadLectura[];
}

export class ConsultarNovedadesEmpleadoCasoDeUso {
    constructor(
        private readonly repoEmpleados: RepositorioEmpleados,
        private readonly consultaNovedades: ConsultaNovedades,
    ) {}

    async ejecutar(empleadoId: string, contexto: ContextoSolicitud): Promise<ResultadoNovedadesEmpleado> {
        if (!contexto?.permisos?.includes('PER-UC-003') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-003 para consultar novedades de empleados.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const empleadoUuid = new IdentificadorUuid(empleadoId);

        const empleado = await this.repoEmpleados.buscarPorId(empresaUuid, empleadoUuid);
        if (!empleado) {
            throw new ErrorEmpleadoNoEncontrado(empleadoId);
        }

        const [restricciones, indisponibilidades] = await Promise.all([
            this.consultaNovedades.listarRestriccionesPorEmpleado(contexto.empresaId, empleadoId),
            this.consultaNovedades.listarIndisponibilidadesPorEmpleado(contexto.empresaId, empleadoId),
        ]);

        return {
            restricciones,
            indisponibilidades,
        };
    }
}
