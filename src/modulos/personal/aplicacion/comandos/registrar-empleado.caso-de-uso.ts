import { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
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
import { Empleado } from '../../dominio/agregados/empleado';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { VerificadorCupoEmpleados } from '../puertos';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorDocumentoDuplicado,
    ErrorLimiteEmpleadosAlcanzado,
} from '../../dominio/errores';
import { EmpleadoResumenLectura } from '../modelos-lectura';

export interface ContactoEmergenciaEntrada {
    nombre: string;
    vinculo: string;
    telefono: string;
}

export interface LicenciaEntrada {
    tipo: string;
    numero?: string;
    emitidaEn?: string;
    venceEn?: string;
    archivoId?: string;
}

export interface RegistrarEmpleadoComando {
    tipoDocumento: TipoDocumento;
    numeroDocumento: string;
    detalleTipoDocumento?: string;
    nombre: string;
    apellido: string;
    telefonoContacto: string;
    fechaInicioLaboral: string;
    fechaNacimiento?: string;
    domicilio?: string;
    grupoSanguineo?: GrupoSanguineo;
    factorSanguineo?: FactorSanguineo;
    especialidad?: string;
    notas?: string;
    contactosEmergencia?: ContactoEmergenciaEntrada[];
    licencias?: LicenciaEntrada[];
}

export class RegistrarEmpleadoCasoDeUso {
    constructor(
        private readonly repositorio: RepositorioEmpleados,
        private readonly verificadorCupo: VerificadorCupoEmpleados,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: RegistrarEmpleadoComando, contexto: ContextoSolicitud): Promise<EmpleadoResumenLectura> {
        if (!contexto?.permisos?.includes('PER-UC-001') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-001 para registrar empleados.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const docVo = DocumentoIdentidad.crear(comando.tipoDocumento, comando.numeroDocumento, comando.detalleTipoDocumento);

        // PER-BR-002: Documento único en la Empresa
        const existente = await this.repositorio.buscarPorDocumento(empresaUuid, docVo.tipo, docVo.numero);
        if (existente) {
            throw new ErrorDocumentoDuplicado(docVo.tipo, docVo.numero);
        }

        // PER-BR-006: Verificar cupo de empleados activos
        const activosActuales = await this.repositorio.contarActivos(empresaUuid);
        const cupoDisponible = await this.verificadorCupo.verificarCupoDisponible(contexto.empresaId, activosActuales);
        if (!cupoDisponible) {
            throw new ErrorLimiteEmpleadosAlcanzado();
        }

        const nuevoId = new IdentificadorUuid(this.generadorIdentificadores.generar());
        const nombreVo = NombrePersona.crear(comando.nombre);
        const apellidoVo = ApellidoPersona.crear(comando.apellido);
        const telVo = TelefonoContacto.crear(comando.telefonoContacto);
        const fechaInicioVo = new FechaCivil(comando.fechaInicioLaboral);

        const fechaNacVo = comando.fechaNacimiento ? new FechaCivil(comando.fechaNacimiento) : undefined;
        const domVo = comando.domicilio ? DomicilioEmpleado.crear(comando.domicilio) : undefined;
        const espVo = comando.especialidad ? EspecialidadEmpleado.crear(comando.especialidad) : undefined;
        const notasVo = comando.notas ? NotasEmpleado.crear(comando.notas) : undefined;

        const empleado = Empleado.crearNuevo({
            id: nuevoId,
            empresaId: empresaUuid,
            documento: docVo,
            nombre: nombreVo,
            apellido: apellidoVo,
            telefonoContacto: telVo,
            fechaInicioLaboral: fechaInicioVo,
            fechaNacimiento: fechaNacVo,
            domicilio: domVo,
            grupoSanguineo: comando.grupoSanguineo,
            factorSanguineo: comando.factorSanguineo,
            especialidad: espVo,
            notas: notasVo,
        });

        if (comando.contactosEmergencia?.length) {
            empleado.sincronizarContactos(
                comando.contactosEmergencia.map((c) => ({
                    id: new IdentificadorUuid(this.generadorIdentificadores.generar()),
                    nombre: c.nombre,
                    vinculo: c.vinculo,
                    telefono: c.telefono,
                })),
            );
        }

        if (comando.licencias?.length) {
            empleado.sincronizarLicencias(
                comando.licencias.map((l) => ({
                    id: new IdentificadorUuid(this.generadorIdentificadores.generar()),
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
            fechaInicioLaboral: fechaInicioVo.valor,
            version: empleado.version,
            creadoEn: empleado.creadoEn.valor,
            actualizadoEn: empleado.actualizadoEn.valor,
        };
    }
}
