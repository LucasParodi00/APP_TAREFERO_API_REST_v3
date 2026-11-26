import type {
    TipoObservacionLectura,
    ObservacionResumenLectura,
    ObservacionDetalleLectura,
    PeriodoFenologicoLectura,
    EvolucionFenologicaLectura,
    ProblemaSanitarioLectura,
    SeguimientoSanitarioLectura,
    OrdenLaborGeneradaLectura,
} from '../modelos-lectura';
import type { UrgenciaObservacion } from '../../dominio/enumeraciones';

export interface FiltroListarTiposObservacion {
    estado?: string;
    limite?: number;
    desplazamiento?: number;
}

export interface RespuestaPaginada<T> {
    elementos: T[];
    total: number;
    limite: number;
    desplazamiento: number;
}

export interface FiltroListarObservaciones {
    tipoObservacionId?: string;
    urgencia?: string;
    estado?: string;
    chacraId?: string;
    loteId?: string;
    implantacionId?: string;
    fechaDesde?: Date;
    fechaHasta?: Date;
    limite?: number;
    desplazamiento?: number;
}

export interface FiltroListarProblemasSanitarios {
    cultivoId?: string;
    estado?: string;
    limite?: number;
    desplazamiento?: number;
}

export interface ProveedorContextoProductivoPuerto {
    validarEstadoFenologico(
        empresaId: string,
        estadoFenologicoId: string,
        implantacionId?: string,
    ): Promise<{ valido: boolean; nombre?: string; cultivoId?: string }>;
    obtenerCultivoDeImplantacion(empresaId: string, implantacionId: string): Promise<string | null>;
    obtenerNombreEstadoFenologico(empresaId: string, estadoFenologicoId: string): Promise<string | null>;
    validarImplantacionPerteneceAEmpresa(empresaId: string, implantacionId: string): Promise<boolean>;
}

export const TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO = Symbol('TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO');

export interface ProveedorLaboresPuerto {
    generarOrdenLabor(datos: {
        empresaId: string;
        observacionId: string;
        tipoLaborId: string;
        urgencia: UrgenciaObservacion;
        nota: string;
        chacraId?: string | null;
        loteId?: string | null;
        implantacionId?: string | null;
        fechaTentativaInicio?: string;
        campaniaIdSeleccionada?: string;
        solicitanteCuentaId: string;
    }): Promise<OrdenLaborGeneradaLectura>;
}

export const TOKEN_PROVEEDOR_LABORES = Symbol('TOKEN_PROVEEDOR_LABORES');

export interface ServicioTerritorioObservacionesPuerto {
    validarChacraPerteneceAEmpresa(empresaId: string, chacraId: string): Promise<boolean>;
    validarLotePerteneceAChacra(empresaId: string, chacraId: string, loteId: string): Promise<boolean>;
    validarLotePerteneceAEmpresa(empresaId: string, loteId: string): Promise<boolean>;
}

export const TOKEN_SERVICIO_TERRITORIO_OBSERVACIONES = Symbol('TOKEN_SERVICIO_TERRITORIO_OBSERVACIONES');

export interface ServicioArchivosObservacionesPuerto {
    validarArchivoPerteneceAEmpresa(empresaId: string, archivoId: string): Promise<boolean>;
}

export const TOKEN_SERVICIO_ARCHIVOS_OBSERVACIONES = Symbol('TOKEN_SERVICIO_ARCHIVOS_OBSERVACIONES');

export interface VerificadorEmpleadoObservadorPuerto {
    verificarEmpleadoActivo(empresaId: string, empleadoId: string): Promise<boolean>;
}

export const TOKEN_VERIFICADOR_EMPLEADO_OBSERVACIONES = Symbol('TOKEN_VERIFICADOR_EMPLEADO_OBSERVACIONES');

export interface ConsultaTiposObservacionPuerto {
    listar(empresaId: string, filtro?: FiltroListarTiposObservacion): Promise<RespuestaPaginada<TipoObservacionLectura>>;
    consultarPorId(empresaId: string, id: string): Promise<TipoObservacionLectura | null>;
}

export const TOKEN_CONSULTA_TIPOS_OBSERVACION = Symbol('TOKEN_CONSULTA_TIPOS_OBSERVACION');

export interface ConsultaObservacionesPuerto {
    listar(empresaId: string, filtro: FiltroListarObservaciones): Promise<RespuestaPaginada<ObservacionResumenLectura>>;
    consultarPorId(empresaId: string, id: string): Promise<ObservacionDetalleLectura | null>;
}

export const TOKEN_CONSULTA_OBSERVACIONES = Symbol('TOKEN_CONSULTA_OBSERVACIONES');

export interface ConsultaHistorialFenologicoPuerto {
    consultarEvolucion(empresaId: string, implantacionId: string): Promise<EvolucionFenologicaLectura>;
    consultarPorId(empresaId: string, id: string): Promise<PeriodoFenologicoLectura | null>;
}

export const TOKEN_CONSULTA_HISTORIAL_FENOLOGICO = Symbol('TOKEN_CONSULTA_HISTORIAL_FENOLOGICO');

export interface ConsultaProblemasSanitariosPuerto {
    listar(empresaId: string, filtro?: FiltroListarProblemasSanitarios): Promise<RespuestaPaginada<ProblemaSanitarioLectura>>;
    consultarPorId(empresaId: string, id: string): Promise<ProblemaSanitarioLectura | null>;
}

export const TOKEN_CONSULTA_PROBLEMAS_SANITARIOS = Symbol('TOKEN_CONSULTA_PROBLEMAS_SANITARIOS');

export interface ConsultaSeguimientosSanitariosPuerto {
    listarPorObservacion(empresaId: string, observacionId: string): Promise<SeguimientoSanitarioLectura[]>;
}

export const TOKEN_CONSULTA_SEGUIMIENTOS_SANITARIOS = Symbol('TOKEN_CONSULTA_SEGUIMIENTOS_SANITARIOS');

export const TOKEN_REPOSITORIO_TIPOS_OBSERVACION = Symbol('TOKEN_REPOSITORIO_TIPOS_OBSERVACION');
export const TOKEN_REPOSITORIO_OBSERVACIONES = Symbol('TOKEN_REPOSITORIO_OBSERVACIONES');
export const TOKEN_REPOSITORIO_PERIODOS_FENOLOGICOS = Symbol('TOKEN_REPOSITORIO_PERIODOS_FENOLOGICOS');
export const TOKEN_REPOSITORIO_PROBLEMAS_SANITARIOS = Symbol('TOKEN_REPOSITORIO_PROBLEMAS_SANITARIOS');
