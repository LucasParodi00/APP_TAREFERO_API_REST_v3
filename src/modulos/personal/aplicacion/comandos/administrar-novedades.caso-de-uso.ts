import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { TipoIndisponibilidad } from '../../dominio/enumeraciones';
import { MensajeOperativo, MotivoAnulacionNovedad } from '../../dominio/objetos-valor';
import { RestriccionOperativa } from '../../dominio/agregados/restriccion-operativa';
import { Indisponibilidad } from '../../dominio/agregados/indisponibilidad';
import {
    RepositorioEmpleados,
    RepositorioRestriccionesOperativas,
    RepositorioIndisponibilidades,
} from '../../dominio/repositorios';
import { ValidadorArchivoPrivado } from '../puertos';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorEmpleadoNoEncontrado,
    ErrorNovedadNoEncontrada,
    ErrorVersionConflicto,
    ErrorDatoPersonalInvalido,
} from '../../dominio/errores';
import { RestriccionOperativaLectura, IndisponibilidadLectura } from '../modelos-lectura';

// Comandos Restricción
export interface RegistrarRestriccionComando {
    empleadoId: string;
    tipo: string;
    inicio: string;
    fin?: string;
    mensajeOperativo: string;
}

export interface ModificarRestriccionComando {
    id: string;
    tipo?: string;
    inicio?: string;
    fin?: string | null;
    mensajeOperativo?: string;
    versionEsperada?: number;
}

export interface AnularRestriccionComando {
    id: string;
    motivo: string;
    versionEsperada?: number;
}

export interface ResultadoAnularRestriccion {
    id: string;
    version: number;
}
export type ResultadoRegistrarRestriccion = RestriccionOperativaLectura;
export type ResultadoModificarRestriccion = RestriccionOperativaLectura;

// Comandos Indisponibilidad
export interface RegistrarIndisponibilidadComando {
    empleadoId: string;
    tipo: TipoIndisponibilidad;
    inicio: string;
    fin: string;
    mensajeOperativo: string;
    archivoId?: string;
}

export interface ModificarIndisponibilidadComando {
    id: string;
    tipo?: TipoIndisponibilidad;
    inicio?: string;
    fin?: string;
    mensajeOperativo?: string;
    archivoId?: string | null;
    versionEsperada?: number;
}

export interface AnularIndisponibilidadComando {
    id: string;
    motivo: string;
    versionEsperada?: number;
}

export interface ResultadoAnularIndisponibilidad {
    id: string;
    version: number;
}
export type ResultadoRegistrarIndisponibilidad = IndisponibilidadLectura;
export type ResultadoModificarIndisponibilidad = IndisponibilidadLectura;

export class RegistrarRestriccionCasoDeUso {
    constructor(
        private readonly repoEmpleados: RepositorioEmpleados,
        private readonly repoRestricciones: RepositorioRestriccionesOperativas,
        private readonly generadorId: GeneradorIdentificadores,
    ) {}

    async ejecutar(comando: RegistrarRestriccionComando, contexto: ContextoSolicitud): Promise<RestriccionOperativaLectura> {
        if (!contexto?.permisos?.includes('PER-UC-003') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-003 para registrar restricciones.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const empleadoUuid = new IdentificadorUuid(comando.empleadoId);

        const empleado = await this.repoEmpleados.buscarPorId(empresaUuid, empleadoUuid);
        if (!empleado) {
            throw new ErrorEmpleadoNoEncontrado(comando.empleadoId);
        }

        const restriccion = RestriccionOperativa.crearNueva({
            id: new IdentificadorUuid(this.generadorId.generar()),
            empresaId: empresaUuid,
            empleadoId: empleadoUuid,
            tipo: comando.tipo,
            inicio: new FechaCivil(comando.inicio),
            fin: comando.fin ? new FechaCivil(comando.fin) : undefined,
            mensajeOperativo: MensajeOperativo.crear(comando.mensajeOperativo),
        });

        await this.repoRestricciones.guardar(restriccion);

        return {
            id: restriccion.id.valor,
            empresaId: restriccion.empresaId.valor,
            empleadoId: restriccion.empleadoId.valor,
            tipo: restriccion.tipo,
            inicio: restriccion.inicio.valor,
            fin: restriccion.fin?.valor,
            mensajeOperativo: restriccion.mensajeOperativo.valor,
            anulada: restriccion.estaAnulada(),
            anuladaEn: restriccion.anuladaEn?.valor,
            anuladaPorCuentaId: restriccion.anuladaPorCuentaId?.valor,
            motivoAnulacion: restriccion.motivoAnulacion?.valor,
            version: restriccion.version,
            creadoEn: restriccion.creadoEn.valor,
            actualizadoEn: restriccion.actualizadoEn.valor,
        };
    }
}

export class ModificarRestriccionCasoDeUso {
    constructor(private readonly repoRestricciones: RepositorioRestriccionesOperativas) {}

    async ejecutar(comando: ModificarRestriccionComando, contexto: ContextoSolicitud): Promise<RestriccionOperativaLectura> {
        if (!contexto?.permisos?.includes('PER-UC-003') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-003 para modificar restricciones.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const restriccionUuid = new IdentificadorUuid(comando.id);

        const restriccion = await this.repoRestricciones.buscarPorId(empresaUuid, restriccionUuid);
        if (!restriccion) {
            throw new ErrorNovedadNoEncontrada(comando.id);
        }

        if (comando.versionEsperada !== undefined && restriccion.version !== comando.versionEsperada) {
            throw new ErrorVersionConflicto();
        }

        restriccion.modificar({
            tipo: comando.tipo,
            inicio: comando.inicio ? new FechaCivil(comando.inicio) : undefined,
            fin: comando.fin !== undefined ? (comando.fin ? new FechaCivil(comando.fin) : null) : undefined,
            mensajeOperativo: comando.mensajeOperativo ? MensajeOperativo.crear(comando.mensajeOperativo) : undefined,
        });

        await this.repoRestricciones.guardar(restriccion);

        return {
            id: restriccion.id.valor,
            empresaId: restriccion.empresaId.valor,
            empleadoId: restriccion.empleadoId.valor,
            tipo: restriccion.tipo,
            inicio: restriccion.inicio.valor,
            fin: restriccion.fin?.valor,
            mensajeOperativo: restriccion.mensajeOperativo.valor,
            anulada: restriccion.estaAnulada(),
            anuladaEn: restriccion.anuladaEn?.valor,
            anuladaPorCuentaId: restriccion.anuladaPorCuentaId?.valor,
            motivoAnulacion: restriccion.motivoAnulacion?.valor,
            version: restriccion.version,
            creadoEn: restriccion.creadoEn.valor,
            actualizadoEn: restriccion.actualizadoEn.valor,
        };
    }
}

export class AnularRestriccionCasoDeUso {
    constructor(private readonly repoRestricciones: RepositorioRestriccionesOperativas) {}

    async ejecutar(comando: AnularRestriccionComando, contexto: ContextoSolicitud): Promise<ResultadoAnularRestriccion> {
        if (!contexto?.permisos?.includes('PER-UC-003') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-003 para anular restricciones.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const restriccionUuid = new IdentificadorUuid(comando.id);

        const restriccion = await this.repoRestricciones.buscarPorId(empresaUuid, restriccionUuid);
        if (!restriccion) {
            throw new ErrorNovedadNoEncontrada(comando.id);
        }

        if (comando.versionEsperada !== undefined && restriccion.version !== comando.versionEsperada) {
            throw new ErrorVersionConflicto();
        }

        const motivoVo = MotivoAnulacionNovedad.crear(comando.motivo);
        const actorUuid = new IdentificadorUuid(contexto.actorId || contexto.cuentaEmpresaId || empresaUuid.valor);

        restriccion.anular(actorUuid, motivoVo);
        await this.repoRestricciones.guardar(restriccion);

        return {
            id: restriccion.id.valor,
            version: restriccion.version,
        };
    }
}

export class RegistrarIndisponibilidadCasoDeUso {
    constructor(
        private readonly repoEmpleados: RepositorioEmpleados,
        private readonly repoIndisponibilidades: RepositorioIndisponibilidades,
        private readonly validadorArchivo: ValidadorArchivoPrivado,
        private readonly generadorId: GeneradorIdentificadores,
    ) {}

    async ejecutar(comando: RegistrarIndisponibilidadComando, contexto: ContextoSolicitud): Promise<IndisponibilidadLectura> {
        if (!contexto?.permisos?.includes('PER-UC-003') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-003 para registrar indisponibilidades.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const empleadoUuid = new IdentificadorUuid(comando.empleadoId);

        const empleado = await this.repoEmpleados.buscarPorId(empresaUuid, empleadoUuid);
        if (!empleado) {
            throw new ErrorEmpleadoNoEncontrado(comando.empleadoId);
        }

        let archivoUuid: IdentificadorUuid | undefined = undefined;
        if (comando.archivoId) {
            const valido = await this.validadorArchivo.validarArchivoPerteneceAEmpresa(contexto.empresaId, comando.archivoId);
            if (!valido) {
                throw new ErrorDatoPersonalInvalido('El archivo adjunto no pertenece a la Empresa autorizada.');
            }
            archivoUuid = new IdentificadorUuid(comando.archivoId);
        }

        const indisponibilidad = Indisponibilidad.crearNueva({
            id: new IdentificadorUuid(this.generadorId.generar()),
            empresaId: empresaUuid,
            empleadoId: empleadoUuid,
            tipo: comando.tipo,
            inicio: new FechaCivil(comando.inicio),
            fin: new FechaCivil(comando.fin),
            mensajeOperativo: MensajeOperativo.crear(comando.mensajeOperativo),
            archivoId: archivoUuid,
        });

        await this.repoIndisponibilidades.guardar(indisponibilidad);

        return {
            id: indisponibilidad.id.valor,
            empresaId: indisponibilidad.empresaId.valor,
            empleadoId: indisponibilidad.empleadoId.valor,
            tipo: indisponibilidad.tipo,
            inicio: indisponibilidad.inicio.valor,
            fin: indisponibilidad.fin.valor,
            mensajeOperativo: indisponibilidad.mensajeOperativo.valor,
            archivoId: indisponibilidad.archivoId?.valor,
            anulada: indisponibilidad.estaAnulada(),
            anuladaEn: indisponibilidad.anuladaEn?.valor,
            anuladaPorCuentaId: indisponibilidad.anuladaPorCuentaId?.valor,
            motivoAnulacion: indisponibilidad.motivoAnulacion?.valor,
            version: indisponibilidad.version,
            creadoEn: indisponibilidad.creadoEn.valor,
            actualizadoEn: indisponibilidad.actualizadoEn.valor,
        };
    }
}

export class ModificarIndisponibilidadCasoDeUso {
    constructor(
        private readonly repoIndisponibilidades: RepositorioIndisponibilidades,
        private readonly validadorArchivo: ValidadorArchivoPrivado,
    ) {}

    async ejecutar(comando: ModificarIndisponibilidadComando, contexto: ContextoSolicitud): Promise<IndisponibilidadLectura> {
        if (!contexto?.permisos?.includes('PER-UC-003') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-003 para modificar indisponibilidades.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const indispUuid = new IdentificadorUuid(comando.id);

        const indisp = await this.repoIndisponibilidades.buscarPorId(empresaUuid, indispUuid);
        if (!indisp) {
            throw new ErrorNovedadNoEncontrada(comando.id);
        }

        if (comando.versionEsperada !== undefined && indisp.version !== comando.versionEsperada) {
            throw new ErrorVersionConflicto();
        }

        let nuevoArchivoUuid: IdentificadorUuid | null | undefined = undefined;
        if (comando.archivoId !== undefined) {
            if (comando.archivoId) {
                const valido = await this.validadorArchivo.validarArchivoPerteneceAEmpresa(contexto.empresaId, comando.archivoId);
                if (!valido) {
                    throw new ErrorDatoPersonalInvalido('El archivo adjunto no pertenece a la Empresa autorizada.');
                }
                nuevoArchivoUuid = new IdentificadorUuid(comando.archivoId);
            } else {
                nuevoArchivoUuid = null;
            }
        }

        indisp.modificar({
            tipo: comando.tipo,
            inicio: comando.inicio ? new FechaCivil(comando.inicio) : undefined,
            fin: comando.fin ? new FechaCivil(comando.fin) : undefined,
            mensajeOperativo: comando.mensajeOperativo ? MensajeOperativo.crear(comando.mensajeOperativo) : undefined,
            archivoId: nuevoArchivoUuid,
        });

        await this.repoIndisponibilidades.guardar(indisp);

        return {
            id: indisp.id.valor,
            empresaId: indisp.empresaId.valor,
            empleadoId: indisp.empleadoId.valor,
            tipo: indisp.tipo,
            inicio: indisp.inicio.valor,
            fin: indisp.fin.valor,
            mensajeOperativo: indisp.mensajeOperativo.valor,
            archivoId: indisp.archivoId?.valor,
            anulada: indisp.estaAnulada(),
            anuladaEn: indisp.anuladaEn?.valor,
            anuladaPorCuentaId: indisp.anuladaPorCuentaId?.valor,
            motivoAnulacion: indisp.motivoAnulacion?.valor,
            version: indisp.version,
            creadoEn: indisp.creadoEn.valor,
            actualizadoEn: indisp.actualizadoEn.valor,
        };
    }
}

export class AnularIndisponibilidadCasoDeUso {
    constructor(private readonly repoIndisponibilidades: RepositorioIndisponibilidades) {}

    async ejecutar(
        comando: AnularIndisponibilidadComando,
        contexto: ContextoSolicitud,
    ): Promise<ResultadoAnularIndisponibilidad> {
        if (!contexto?.permisos?.includes('PER-UC-003') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-003 para anular indisponibilidades.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const indispUuid = new IdentificadorUuid(comando.id);

        const indisp = await this.repoIndisponibilidades.buscarPorId(empresaUuid, indispUuid);
        if (!indisp) {
            throw new ErrorNovedadNoEncontrada(comando.id);
        }

        if (comando.versionEsperada !== undefined && indisp.version !== comando.versionEsperada) {
            throw new ErrorVersionConflicto();
        }

        const motivoVo = MotivoAnulacionNovedad.crear(comando.motivo);
        const actorUuid = new IdentificadorUuid(contexto.actorId || contexto.cuentaEmpresaId || empresaUuid.valor);

        indisp.anular(actorUuid, motivoVo);
        await this.repoIndisponibilidades.guardar(indisp);

        return {
            id: indisp.id.valor,
            version: indisp.version,
        };
    }
}
