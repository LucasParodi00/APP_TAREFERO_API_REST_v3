import { EjecutorIdempotente, RespuestaEjecucionIdempotente, UnidadTransaccional } from '../../../../comun/aplicacion';
import { HuellaSolicitud } from '../../../../comun/dominio';
import {
    CrearCultivoCasoDeUso,
    ParametrosCrearCultivo,
    ModificarCultivoCasoDeUso,
    ParametrosModificarCultivo,
    InactivarCultivoCasoDeUso,
    ParametrosInactivarCultivo,
    CrearVariedadCasoDeUso,
    ParametrosCrearVariedad,
    ModificarVariedadCasoDeUso,
    ParametrosModificarVariedad,
    InactivarVariedadCasoDeUso,
    ParametrosInactivarVariedad,
    HabilitarCultivoEmpresaCasoDeUso,
    ParametrosHabilitarCultivoEmpresa,
    InhabilitarCultivoEmpresaCasoDeUso,
    ParametrosInhabilitarCultivoEmpresa,
    HabilitarVariedadEmpresaCasoDeUso,
    ParametrosHabilitarVariedadEmpresa,
    InhabilitarVariedadEmpresaCasoDeUso,
    ParametrosInhabilitarVariedadEmpresa,
    CrearPerfilCultivoCasoDeUso,
    ParametrosCrearPerfilCultivo,
    CrearVersionPerfilCasoDeUso,
    ParametrosCrearVersionPerfil,
    ModificarBorradorPerfilCasoDeUso,
    ParametrosModificarBorradorPerfil,
    PublicarVersionPerfilCasoDeUso,
    ParametrosPublicarVersionPerfil,
    InactivarVersionPerfilCasoDeUso,
    ParametrosInactivarVersionPerfil,
    CrearEstadoFenologicoCasoDeUso,
    ParametrosCrearEstadoFenologico,
    ModificarEstadoFenologicoCasoDeUso,
    ParametrosModificarEstadoFenologico,
    ReordenarEstadosFenologicosCasoDeUso,
    ParametrosReordenarEstadosFenologicos,
    InactivarEstadoFenologicoCasoDeUso,
    ParametrosInactivarEstadoFenologico,
} from '../comandos';
import {
    CultivoResumenLectura,
    CultivoDetalleLectura,
    VariedadResumenLectura,
    VariedadDetalleLectura,
    HabilitacionCultivoLectura,
    HabilitacionVariedadLectura,
    PerfilDetalleLectura,
    VersionPerfilLectura,
    EstadoFenologicoLectura,
} from '../modelos-lectura';

export interface ParametrosCoordinadorEscritura<TComando> {
    comando: TComando;
    claveIdempotencia?: string | null;
    huella: HuellaSolicitud;
}

export interface DependenciasCoordinadorEscriturasContextoProductivo {
    ejecutorIdempotente: EjecutorIdempotente;
    unidadTransaccional?: UnidadTransaccional;
    casoUsoCrearCultivo?: CrearCultivoCasoDeUso;
    casoUsoModificarCultivo?: ModificarCultivoCasoDeUso;
    casoUsoInactivarCultivo?: InactivarCultivoCasoDeUso;
    casoUsoCrearVariedad?: CrearVariedadCasoDeUso;
    casoUsoModificarVariedad?: ModificarVariedadCasoDeUso;
    casoUsoInactivarVariedad?: InactivarVariedadCasoDeUso;
    casoUsoHabilitarCultivo?: HabilitarCultivoEmpresaCasoDeUso;
    casoUsoInhabilitarCultivo?: InhabilitarCultivoEmpresaCasoDeUso;
    casoUsoHabilitarVariedad?: HabilitarVariedadEmpresaCasoDeUso;
    casoUsoInhabilitarVariedad?: InhabilitarVariedadEmpresaCasoDeUso;
    casoUsoCrearPerfil?: CrearPerfilCultivoCasoDeUso;
    casoUsoCrearVersion?: CrearVersionPerfilCasoDeUso;
    casoUsoModificarBorrador?: ModificarBorradorPerfilCasoDeUso;
    casoUsoPublicarVersion?: PublicarVersionPerfilCasoDeUso;
    casoUsoInactivarVersion?: InactivarVersionPerfilCasoDeUso;
    casoUsoCrearEstado?: CrearEstadoFenologicoCasoDeUso;
    casoUsoModificarEstado?: ModificarEstadoFenologicoCasoDeUso;
    casoUsoReordenarEstados?: ReordenarEstadosFenologicosCasoDeUso;
    casoUsoInactivarEstado?: InactivarEstadoFenologicoCasoDeUso;
}

export class CoordinadorEscriturasContextoProductivo {
    private readonly ejecutorIdempotente: EjecutorIdempotente;
    private readonly unidadTransaccional?: UnidadTransaccional;

    private readonly casoUsoCrearCultivo?: CrearCultivoCasoDeUso;
    private readonly casoUsoModificarCultivo?: ModificarCultivoCasoDeUso;
    private readonly casoUsoInactivarCultivo?: InactivarCultivoCasoDeUso;
    private readonly casoUsoCrearVariedad?: CrearVariedadCasoDeUso;
    private readonly casoUsoModificarVariedad?: ModificarVariedadCasoDeUso;
    private readonly casoUsoInactivarVariedad?: InactivarVariedadCasoDeUso;
    private readonly casoUsoHabilitarCultivo?: HabilitarCultivoEmpresaCasoDeUso;
    private readonly casoUsoInhabilitarCultivo?: InhabilitarCultivoEmpresaCasoDeUso;
    private readonly casoUsoHabilitarVariedad?: HabilitarVariedadEmpresaCasoDeUso;
    private readonly casoUsoInhabilitarVariedad?: InhabilitarVariedadEmpresaCasoDeUso;
    private readonly casoUsoCrearPerfil?: CrearPerfilCultivoCasoDeUso;
    private readonly casoUsoCrearVersion?: CrearVersionPerfilCasoDeUso;
    private readonly casoUsoModificarBorrador?: ModificarBorradorPerfilCasoDeUso;
    private readonly casoUsoPublicarVersion?: PublicarVersionPerfilCasoDeUso;
    private readonly casoUsoInactivarVersion?: InactivarVersionPerfilCasoDeUso;
    private readonly casoUsoCrearEstado?: CrearEstadoFenologicoCasoDeUso;
    private readonly casoUsoModificarEstado?: ModificarEstadoFenologicoCasoDeUso;
    private readonly casoUsoReordenarEstados?: ReordenarEstadosFenologicosCasoDeUso;
    private readonly casoUsoInactivarEstado?: InactivarEstadoFenologicoCasoDeUso;

    constructor(deps: DependenciasCoordinadorEscriturasContextoProductivo) {
        this.ejecutorIdempotente = deps.ejecutorIdempotente;
        this.unidadTransaccional = deps.unidadTransaccional;
        this.casoUsoCrearCultivo = deps.casoUsoCrearCultivo;
        this.casoUsoModificarCultivo = deps.casoUsoModificarCultivo;
        this.casoUsoInactivarCultivo = deps.casoUsoInactivarCultivo;
        this.casoUsoCrearVariedad = deps.casoUsoCrearVariedad;
        this.casoUsoModificarVariedad = deps.casoUsoModificarVariedad;
        this.casoUsoInactivarVariedad = deps.casoUsoInactivarVariedad;
        this.casoUsoHabilitarCultivo = deps.casoUsoHabilitarCultivo;
        this.casoUsoInhabilitarCultivo = deps.casoUsoInhabilitarCultivo;
        this.casoUsoHabilitarVariedad = deps.casoUsoHabilitarVariedad;
        this.casoUsoInhabilitarVariedad = deps.casoUsoInhabilitarVariedad;
        this.casoUsoCrearPerfil = deps.casoUsoCrearPerfil;
        this.casoUsoCrearVersion = deps.casoUsoCrearVersion;
        this.casoUsoModificarBorrador = deps.casoUsoModificarBorrador;
        this.casoUsoPublicarVersion = deps.casoUsoPublicarVersion;
        this.casoUsoInactivarVersion = deps.casoUsoInactivarVersion;
        this.casoUsoCrearEstado = deps.casoUsoCrearEstado;
        this.casoUsoModificarEstado = deps.casoUsoModificarEstado;
        this.casoUsoReordenarEstados = deps.casoUsoReordenarEstados;
        this.casoUsoInactivarEstado = deps.casoUsoInactivarEstado;
    }

    private ejecutarTransaccional<T>(operacion: () => Promise<T>): Promise<T> {
        if (this.unidadTransaccional) {
            return this.unidadTransaccional.ejecutar(operacion);
        }
        return operacion();
    }

    public async crearCultivo(
        params: ParametrosCoordinadorEscritura<ParametrosCrearCultivo>,
    ): Promise<RespuestaEjecucionIdempotente<CultivoResumenLectura>> {
        return this.ejecutorIdempotente.ejecutar<CultivoResumenLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'crearCultivo',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoCrearCultivo!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 201,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as CultivoResumenLectura,
        });
    }

    public async modificarCultivo(
        params: ParametrosCoordinadorEscritura<ParametrosModificarCultivo>,
    ): Promise<RespuestaEjecucionIdempotente<CultivoDetalleLectura>> {
        return this.ejecutorIdempotente.ejecutar<CultivoDetalleLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'modificarCultivo',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoModificarCultivo!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as CultivoDetalleLectura,
        });
    }

    public async inactivarCultivo(
        params: ParametrosCoordinadorEscritura<ParametrosInactivarCultivo>,
    ): Promise<RespuestaEjecucionIdempotente<CultivoResumenLectura>> {
        return this.ejecutorIdempotente.ejecutar<CultivoResumenLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'inactivarCultivo',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoInactivarCultivo!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as CultivoResumenLectura,
        });
    }

    public async crearVariedad(
        params: ParametrosCoordinadorEscritura<ParametrosCrearVariedad>,
    ): Promise<RespuestaEjecucionIdempotente<VariedadResumenLectura>> {
        return this.ejecutorIdempotente.ejecutar<VariedadResumenLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'crearVariedad',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoCrearVariedad!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 201,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as VariedadResumenLectura,
        });
    }

    public async modificarVariedad(
        params: ParametrosCoordinadorEscritura<ParametrosModificarVariedad>,
    ): Promise<RespuestaEjecucionIdempotente<VariedadDetalleLectura>> {
        return this.ejecutorIdempotente.ejecutar<VariedadDetalleLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'modificarVariedad',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoModificarVariedad!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as VariedadDetalleLectura,
        });
    }

    public async inactivarVariedad(
        params: ParametrosCoordinadorEscritura<ParametrosInactivarVariedad>,
    ): Promise<RespuestaEjecucionIdempotente<VariedadResumenLectura>> {
        return this.ejecutorIdempotente.ejecutar<VariedadResumenLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'inactivarVariedad',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoInactivarVariedad!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as VariedadResumenLectura,
        });
    }

    public async habilitarCultivo(
        params: ParametrosCoordinadorEscritura<ParametrosHabilitarCultivoEmpresa>,
    ): Promise<RespuestaEjecucionIdempotente<HabilitacionCultivoLectura>> {
        return this.ejecutorIdempotente.ejecutar<HabilitacionCultivoLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'habilitarCultivo',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoHabilitarCultivo!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as HabilitacionCultivoLectura,
        });
    }

    public async inhabilitarCultivo(
        params: ParametrosCoordinadorEscritura<ParametrosInhabilitarCultivoEmpresa>,
    ): Promise<RespuestaEjecucionIdempotente<HabilitacionCultivoLectura>> {
        return this.ejecutorIdempotente.ejecutar<HabilitacionCultivoLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'inhabilitarCultivo',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoInhabilitarCultivo!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as HabilitacionCultivoLectura,
        });
    }

    public async habilitarVariedad(
        params: ParametrosCoordinadorEscritura<ParametrosHabilitarVariedadEmpresa>,
    ): Promise<RespuestaEjecucionIdempotente<HabilitacionVariedadLectura>> {
        return this.ejecutorIdempotente.ejecutar<HabilitacionVariedadLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'habilitarVariedad',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoHabilitarVariedad!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as HabilitacionVariedadLectura,
        });
    }

    public async inhabilitarVariedad(
        params: ParametrosCoordinadorEscritura<ParametrosInhabilitarVariedadEmpresa>,
    ): Promise<RespuestaEjecucionIdempotente<HabilitacionVariedadLectura>> {
        return this.ejecutorIdempotente.ejecutar<HabilitacionVariedadLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'inhabilitarVariedad',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoInhabilitarVariedad!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as HabilitacionVariedadLectura,
        });
    }

    public async crearPerfil(
        params: ParametrosCoordinadorEscritura<ParametrosCrearPerfilCultivo>,
    ): Promise<RespuestaEjecucionIdempotente<PerfilDetalleLectura>> {
        return this.ejecutorIdempotente.ejecutar<PerfilDetalleLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'crearPerfil',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.empresaId ?? null,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoCrearPerfil!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 201,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as PerfilDetalleLectura,
        });
    }

    public async crearVersionPerfil(
        params: ParametrosCoordinadorEscritura<ParametrosCrearVersionPerfil>,
    ): Promise<RespuestaEjecucionIdempotente<VersionPerfilLectura>> {
        return this.ejecutorIdempotente.ejecutar<VersionPerfilLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'crearVersionPerfil',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoCrearVersion!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 201,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as VersionPerfilLectura,
        });
    }

    public async modificarBorradorPerfil(
        params: ParametrosCoordinadorEscritura<ParametrosModificarBorradorPerfil>,
    ): Promise<RespuestaEjecucionIdempotente<VersionPerfilLectura>> {
        return this.ejecutorIdempotente.ejecutar<VersionPerfilLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'modificarBorradorPerfil',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoModificarBorrador!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as VersionPerfilLectura,
        });
    }

    public async publicarVersionPerfil(
        params: ParametrosCoordinadorEscritura<ParametrosPublicarVersionPerfil>,
    ): Promise<RespuestaEjecucionIdempotente<VersionPerfilLectura>> {
        return this.ejecutorIdempotente.ejecutar<VersionPerfilLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'publicarVersionPerfil',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoPublicarVersion!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as VersionPerfilLectura,
        });
    }

    public async inactivarVersionPerfil(
        params: ParametrosCoordinadorEscritura<ParametrosInactivarVersionPerfil>,
    ): Promise<RespuestaEjecucionIdempotente<VersionPerfilLectura>> {
        return this.ejecutorIdempotente.ejecutar<VersionPerfilLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'inactivarVersionPerfil',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoInactivarVersion!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as VersionPerfilLectura,
        });
    }

    public async crearEstadoFenologico(
        params: ParametrosCoordinadorEscritura<ParametrosCrearEstadoFenologico>,
    ): Promise<RespuestaEjecucionIdempotente<EstadoFenologicoLectura>> {
        return this.ejecutorIdempotente.ejecutar<EstadoFenologicoLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'crearEstadoFenologico',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoCrearEstado!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 201,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as EstadoFenologicoLectura,
        });
    }

    public async modificarEstadoFenologico(
        params: ParametrosCoordinadorEscritura<ParametrosModificarEstadoFenologico>,
    ): Promise<RespuestaEjecucionIdempotente<EstadoFenologicoLectura>> {
        return this.ejecutorIdempotente.ejecutar<EstadoFenologicoLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'modificarEstadoFenologico',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoModificarEstado!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as EstadoFenologicoLectura,
        });
    }

    public async reordenarEstadosFenologicos(
        params: ParametrosCoordinadorEscritura<ParametrosReordenarEstadosFenologicos>,
    ): Promise<RespuestaEjecucionIdempotente<EstadoFenologicoLectura[]>> {
        return this.ejecutorIdempotente.ejecutar<EstadoFenologicoLectura[]>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'reordenarEstadosFenologicos',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoReordenarEstados!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as EstadoFenologicoLectura[],
        });
    }

    public async inactivarEstadoFenologico(
        params: ParametrosCoordinadorEscritura<ParametrosInactivarEstadoFenologico>,
    ): Promise<RespuestaEjecucionIdempotente<EstadoFenologicoLectura>> {
        return this.ejecutorIdempotente.ejecutar<EstadoFenologicoLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'inactivarEstadoFenologico',
            actorId: params.comando.contexto.actorId,
            empresaId: params.comando.contexto.empresaId,
            operacion: () => this.ejecutarTransaccional(() => this.casoUsoInactivarEstado!.ejecutar(params.comando)),
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
            }),
            deserializadorRespuesta: (almacenado) => almacenado.cuerpo as EstadoFenologicoLectura,
        });
    }
}
