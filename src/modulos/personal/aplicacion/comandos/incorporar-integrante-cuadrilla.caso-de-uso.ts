import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { EstadoEmpleado } from '../../dominio/enumeraciones';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorCuadrillaNoEncontrada,
    ErrorEmpleadoNoEncontrado,
    ErrorCapatazNoResponsable,
    ErrorMembresiaCuadrillaInvalida,
    ErrorVersionConflicto,
} from '../../dominio/errores';
import { CuadrillaResumenLectura } from '../modelos-lectura/cuadrilla-lectura';

export interface IncorporarIntegranteCuadrillaComando {
    cuadrillaId: string;
    empleadoId: string;
    fechaInicio: string;
    versionEsperada?: number;
}

export class IncorporarIntegranteCuadrillaCasoDeUso {
    constructor(
        private readonly repoCuadrillas: RepositorioCuadrillas,
        private readonly repoEmpleados: RepositorioEmpleados,
    ) {}

    async ejecutar(comando: IncorporarIntegranteCuadrillaComando, contexto: ContextoSolicitud): Promise<CuadrillaResumenLectura> {
        if (!contexto?.permisos?.includes('PER-UC-005') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-005 para incorporar integrantes a la Cuadrilla.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const cuadrillaUuid = new IdentificadorUuid(comando.cuadrillaId);
        const empleadoUuid = new IdentificadorUuid(comando.empleadoId);

        const cuadrilla = await this.repoCuadrillas.buscarPorId(empresaUuid, cuadrillaUuid);
        if (!cuadrilla) {
            throw new ErrorCuadrillaNoEncontrada(comando.cuadrillaId);
        }

        // PER-BR-011: Capataz debe ser responsable vigente a menos que sea ADMIN
        if (!contexto?.roles?.includes('ADMIN')) {
            const capatazId = contexto.empleadoId || contexto.actorId;
            if (!capatazId || !cuadrilla.esResponsableVigente(new IdentificadorUuid(capatazId))) {
                throw new ErrorCapatazNoResponsable();
            }
        }

        if (comando.versionEsperada !== undefined && cuadrilla.version !== comando.versionEsperada) {
            throw new ErrorVersionConflicto();
        }

        // PER-BR-013: El empleado debe existir en la misma empresa y estar ACTIVO
        const empleado = await this.repoEmpleados.buscarPorId(empresaUuid, empleadoUuid);
        if (!empleado) {
            throw new ErrorEmpleadoNoEncontrado(comando.empleadoId);
        }

        if (empleado.estado !== EstadoEmpleado.ACTIVO) {
            throw new ErrorMembresiaCuadrillaInvalida(
                `El Empleado "${comando.empleadoId}" no se encuentra ACTIVO para integrar una Cuadrilla.`,
            );
        }

        const fechaInicioVo = new FechaCivil(comando.fechaInicio);
        cuadrilla.incorporarIntegrante(empleadoUuid, fechaInicioVo);

        await this.repoCuadrillas.guardar(cuadrilla);

        const resp = cuadrilla.responsableVigente();
        return {
            id: cuadrilla.id.valor,
            empresaId: cuadrilla.empresaId.valor,
            codigo: cuadrilla.codigo.valor,
            nombre: cuadrilla.nombre.valor,
            estado: cuadrilla.estado,
            creadorEmpleadoId: cuadrilla.creadorEmpleadoId.valor,
            capatazResponsableId: resp?.capatazEmpleadoId.valor ?? cuadrilla.creadorEmpleadoId.valor,
            liderActualId: cuadrilla.liderVigente()?.empleadoId.valor,
            cantidadIntegrantesActivos: cuadrilla.integrantesVigentes().length,
            version: cuadrilla.version,
            creadoEn: cuadrilla.creadoEn.valor,
            actualizadoEn: cuadrilla.actualizadoEn.valor,
        };
    }
}
