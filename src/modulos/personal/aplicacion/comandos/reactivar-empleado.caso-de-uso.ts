import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { VerificadorCupoEmpleados } from '../puertos';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorEmpleadoNoEncontrado,
    ErrorVersionConflicto,
    ErrorLimiteEmpleadosAlcanzado,
} from '../../dominio/errores';
import { EmpleadoResumenLectura } from '../modelos-lectura';

export interface ReactivarEmpleadoComando {
    id: string;
    nuevaFechaInicio?: string;
    fechaInicio?: string;
    fechaReingreso?: string;
    versionEsperada?: number;
}

export class ReactivarEmpleadoCasoDeUso {
    constructor(
        private readonly repositorio: RepositorioEmpleados,
        private readonly verificadorCupo: VerificadorCupoEmpleados,
    ) {}

    async ejecutar(comando: ReactivarEmpleadoComando, contexto: ContextoSolicitud): Promise<EmpleadoResumenLectura> {
        if (!contexto?.permisos?.includes('PER-UC-001') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-001 para reactivar empleados.');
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

        if (comando.versionEsperada !== undefined && empleado.version !== comando.versionEsperada) {
            throw new ErrorVersionConflicto();
        }

        // PER-BR-006: Verificar cupo disponible para reactivar
        const activos = await this.repositorio.contarActivos(empresaUuid);
        const cupoDisponible = await this.verificadorCupo.verificarCupoDisponible(contexto.empresaId, activos);
        if (!cupoDisponible) {
            throw new ErrorLimiteEmpleadosAlcanzado();
        }

        // PER-BR-005: Transición de ciclo laboral
        const fechaStr = comando.nuevaFechaInicio || comando.fechaInicio || comando.fechaReingreso || '';
        const nuevaFechaInicioVo = new FechaCivil(fechaStr);
        empleado.reactivar(nuevaFechaInicioVo);

        // PER-BR-008: Reactivación laboral NO habilita acceso automáticamente
        await this.repositorio.guardar(empleado);

        return {
            id: empleado.id.valor,
            empresaId: empleado.empresaId.valor,
            tipoDocumento: empleado.documento.tipo,
            detalleTipoDocumento: empleado.documento.detalleTipo,
            numeroDocumento: empleado.documento.numero,
            nombre: empleado.nombre.valor,
            apellido: empleado.apellido.valor,
            telefonoContacto: empleado.telefonoContacto.valor,
            estado: empleado.estado,
            especialidad: empleado.especialidad?.valor,
            version: empleado.version,
            creadoEn: empleado.creadoEn.valor,
            actualizadoEn: empleado.actualizadoEn.valor,
        };
    }
}
