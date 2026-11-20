import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { TipoDocumento, GrupoSanguineo, FactorSanguineo } from '../../dominio/enumeraciones';
import {
    DocumentoIdentidad,
    NombrePersona,
    ApellidoPersona,
    TelefonoContacto,
    DomicilioEmpleado,
    EspecialidadEmpleado,
    NotasEmpleado,
} from '../../dominio/objetos-valor';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorEmpleadoNoEncontrado,
    ErrorVersionConflicto,
    ErrorDocumentoDuplicado,
} from '../../dominio/errores';
import { EmpleadoResumenLectura } from '../modelos-lectura';
import { ContactoEmergenciaEntrada, LicenciaEntrada } from './registrar-empleado.caso-de-uso';

export interface ModificarEmpleadoComando {
    id: string;
    versionEsperada?: number;
    tipoDocumento?: TipoDocumento;
    numeroDocumento?: string;
    detalleTipoDocumento?: string;
    nombre?: string;
    apellido?: string;
    telefonoContacto?: string;
    fechaNacimiento?: string | null;
    domicilio?: string | null;
    grupoSanguineo?: GrupoSanguineo | null;
    factorSanguineo?: FactorSanguineo | null;
    especialidad?: string | null;
    notas?: string | null;
    contactosEmergencia?: Array<ContactoEmergenciaEntrada & { id?: string }>;
    licencias?: Array<LicenciaEntrada & { id?: string }>;
}

export class ModificarEmpleadoCasoDeUso {
    constructor(private readonly repositorio: RepositorioEmpleados) {}

    async ejecutar(comando: ModificarEmpleadoComando, contexto: ContextoSolicitud): Promise<EmpleadoResumenLectura> {
        if (!contexto?.permisos?.includes('PER-UC-001') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-001 para modificar empleados.');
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

        let nuevoDocVo: DocumentoIdentidad | undefined = undefined;
        if (comando.tipoDocumento && comando.numeroDocumento) {
            nuevoDocVo = DocumentoIdentidad.crear(comando.tipoDocumento, comando.numeroDocumento, comando.detalleTipoDocumento);

            if (nuevoDocVo.tipo !== empleado.documento.tipo || nuevoDocVo.numero !== empleado.documento.numero) {
                const existente = await this.repositorio.buscarPorDocumento(empresaUuid, nuevoDocVo.tipo, nuevoDocVo.numero);
                if (existente && !existente.id.equals(empleado.id)) {
                    throw new ErrorDocumentoDuplicado(nuevoDocVo.tipo, nuevoDocVo.numero);
                }
            }
        }

        empleado.actualizarDatos({
            documento: nuevoDocVo,
            nombre: comando.nombre ? NombrePersona.crear(comando.nombre) : undefined,
            apellido: comando.apellido ? ApellidoPersona.crear(comando.apellido) : undefined,
            telefonoContacto: comando.telefonoContacto ? TelefonoContacto.crear(comando.telefonoContacto) : undefined,
            fechaNacimiento:
                comando.fechaNacimiento !== undefined
                    ? comando.fechaNacimiento
                        ? new FechaCivil(comando.fechaNacimiento)
                        : null
                    : undefined,
            domicilio:
                comando.domicilio !== undefined
                    ? comando.domicilio
                        ? DomicilioEmpleado.crear(comando.domicilio)
                        : null
                    : undefined,
            grupoSanguineo: comando.grupoSanguineo,
            factorSanguineo: comando.factorSanguineo,
            especialidad:
                comando.especialidad !== undefined
                    ? comando.especialidad
                        ? EspecialidadEmpleado.crear(comando.especialidad)
                        : null
                    : undefined,
            notas: comando.notas !== undefined ? (comando.notas ? NotasEmpleado.crear(comando.notas) : null) : undefined,
        });

        if (comando.contactosEmergencia !== undefined) {
            empleado.sincronizarContactos(
                comando.contactosEmergencia.map((c) => ({
                    id: c.id ? new IdentificadorUuid(c.id) : undefined,
                    nombre: c.nombre,
                    vinculo: c.vinculo,
                    telefono: c.telefono,
                })),
            );
        }

        if (comando.licencias !== undefined) {
            empleado.sincronizarLicencias(
                comando.licencias.map((l) => ({
                    id: l.id ? new IdentificadorUuid(l.id) : undefined,
                    tipo: l.tipo,
                    numero: l.numero,
                    emitidaEn: l.emitidaEn ? new FechaCivil(l.emitidaEn) : undefined,
                    venceEn: l.venceEn ? new FechaCivil(l.venceEn) : undefined,
                    archivoId: l.archivoId ? new IdentificadorUuid(l.archivoId) : undefined,
                })),
            );
        }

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
