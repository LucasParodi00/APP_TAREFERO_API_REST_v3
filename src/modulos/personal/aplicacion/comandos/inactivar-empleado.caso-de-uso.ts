import { ContextoSolicitud, UnidadTransaccional } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { MotivoFinPeriodo } from '../../dominio/objetos-valor';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { CoordinadorAccesoEmpleado } from '../puertos';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorEmpleadoNoEncontrado,
    ErrorVersionConflicto,
    ErrorSuspensionAccesoFallida,
} from '../../dominio/errores';
import { EmpleadoResumenLectura } from '../modelos-lectura';

export interface InactivarEmpleadoComando {
    id: string;
    fechaFin: string;
    motivoFin: string;
    versionEsperada?: number;
}

export class InactivarEmpleadoCasoDeUso {
    constructor(
        private readonly repositorio: RepositorioEmpleados,
        private readonly coordinadorAcceso: CoordinadorAccesoEmpleado,
        private readonly unidadTransaccional: UnidadTransaccional,
    ) {}

    async ejecutar(comando: InactivarEmpleadoComando, contexto: ContextoSolicitud): Promise<EmpleadoResumenLectura> {
        if (!contexto?.permisos?.includes('PER-UC-001') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-001 para inactivar empleados.');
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

        const fechaFinVo = new FechaCivil(comando.fechaFin);
        const motivoFinVo = MotivoFinPeriodo.crear(comando.motivoFin);

        // PER-BR-008 / D-03: Transacción atómica coordinada entre PER y ACC
        await this.unidadTransaccional.ejecutar(async () => {
            empleado.inactivar(fechaFinVo, motivoFinVo);
            await this.repositorio.guardar(empleado);

            try {
                await this.coordinadorAcceso.suspenderYRevocarAcceso({
                    empresaId: contexto.empresaId!,
                    empleadoId: empleado.id.valor,
                    motivo: comando.motivoFin,
                });
            } catch (error) {
                throw new ErrorSuspensionAccesoFallida(
                    `Falló la suspensión de acceso en ACC: ${error instanceof Error ? error.message : String(error)}`,
                );
            }
        });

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
