import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaHoraUtc } from '../../../../comun/dominio';
import { EstadoEmpleado } from '../../dominio/enumeraciones';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorCuadrillaNoEncontrada,
    ErrorEmpleadoNoEncontrado,
    ErrorCapatazNoResponsable,
    ErrorVersionConflicto,
} from '../../dominio/errores';
import { CuadrillaResumenLectura } from '../modelos-lectura/cuadrilla-lectura';

export interface ReasignarResponsableCuadrillaComando {
    cuadrillaId: string;
    nuevoCapatazEmpleadoId: string;
    motivo?: string;
    versionEsperada?: number;
}

export class ReasignarResponsableCuadrillaCasoDeUso {
    constructor(
        private readonly repoCuadrillas: RepositorioCuadrillas,
        private readonly repoEmpleados: RepositorioEmpleados,
    ) {}

    async ejecutar(comando: ReasignarResponsableCuadrillaComando, contexto: ContextoSolicitud): Promise<CuadrillaResumenLectura> {
        // PER-UC-006: Solo Administrador puede reasignar responsables
        if (!contexto?.permisos?.includes('PER-UC-006') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-006 para reasignar responsable de la Cuadrilla.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const cuadrillaUuid = new IdentificadorUuid(comando.cuadrillaId);
        const nuevoCapatazUuid = new IdentificadorUuid(comando.nuevoCapatazEmpleadoId);

        const cuadrilla = await this.repoCuadrillas.buscarPorId(empresaUuid, cuadrillaUuid);
        if (!cuadrilla) {
            throw new ErrorCuadrillaNoEncontrada(comando.cuadrillaId);
        }

        if (comando.versionEsperada !== undefined && cuadrilla.version !== comando.versionEsperada) {
            throw new ErrorVersionConflicto();
        }

        // PER-BR-012: Validar que el nuevo responsable exista y esté ACTIVO
        const nuevoCapataz = await this.repoEmpleados.buscarPorId(empresaUuid, nuevoCapatazUuid);
        if (!nuevoCapataz) {
            throw new ErrorEmpleadoNoEncontrado(comando.nuevoCapatazEmpleadoId);
        }

        if (nuevoCapataz.estado !== EstadoEmpleado.ACTIVO) {
            throw new ErrorCapatazNoResponsable('El nuevo Capataz responsable debe ser un empleado con estado ACTIVO.');
        }

        const idActor = contexto.cuentaEmpresaId || contexto.actorId;
        const asignadaPorCuentaId = new IdentificadorUuid(idActor);
        const ahora = FechaHoraUtc.desdeDate(new Date());

        cuadrilla.reasignarResponsable(nuevoCapatazUuid, asignadaPorCuentaId, ahora);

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
