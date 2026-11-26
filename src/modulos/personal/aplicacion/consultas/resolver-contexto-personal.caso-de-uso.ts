import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { ConsultaNovedades } from '../puertos/consulta-novedades.puerto';
import { ErrorEmpleadoNoEncontrado, ErrorTenantInvalido } from '../../dominio/errores';
import { ContextoPersonalLectura } from '../modelos-lectura';

export interface ResolverContextoPersonalParametros {
    empleadoId: string;
}

export class ResolverContextoPersonalCasoDeUso {
    constructor(
        private readonly repositorioEmpleados: RepositorioEmpleados,
        private readonly repositorioRemuneraciones: RepositorioRemuneraciones,
        private readonly consultaNovedades: ConsultaNovedades,
    ) {}

    async ejecutar(
        parametros: ResolverContextoPersonalParametros,
        contexto: ContextoSolicitud,
    ): Promise<ContextoPersonalLectura> {
        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const empleadoUuid = new IdentificadorUuid(parametros.empleadoId);

        const empleado = await this.repositorioEmpleados.buscarPorId(empresaUuid, empleadoUuid);
        if (!empleado) {
            throw new ErrorEmpleadoNoEncontrado(parametros.empleadoId);
        }

        const configRem = await this.repositorioRemuneraciones.buscarConfiguracionPorEmpleado(empresaUuid, empleadoUuid);

        const restricciones = await this.consultaNovedades.listarRestriccionesPorEmpleado(
            contexto.empresaId,
            parametros.empleadoId,
        );
        const restriccionesActivas = restricciones
            .filter((r) => !r.anulada)
            .map((r) => ({
                tipo: r.tipo,
                mensaje: r.mensajeOperativo,
            }));

        const indisponibilidades = await this.consultaNovedades.listarIndisponibilidadesPorEmpleado(
            contexto.empresaId,
            parametros.empleadoId,
        );
        const indisponibilidadVigente = indisponibilidades.find((i) => !i.anulada);

        const nombreCompleto = `${empleado.nombre.valor} ${empleado.apellido.valor}`;
        const documento = `${empleado.documento.tipo} ${empleado.documento.numero}`;

        return {
            empleadoId: empleado.id.valor,
            empresaId: empleado.empresaId.valor,
            nombreCompleto,
            documento,
            estado: empleado.estado,
            modalidadRemuneracion: configRem?.modalidad,
            restriccionesActivas,
            indisponibilidadActiva: indisponibilidadVigente
                ? {
                      tipo: indisponibilidadVigente.tipo,
                      mensaje: indisponibilidadVigente.mensajeOperativo,
                      hasta: indisponibilidadVigente.fin,
                  }
                : undefined,
        };
    }
}
