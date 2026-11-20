import type { TipoObservacionLectura, ObservacionResumenLectura, ObservacionDetalleLectura } from '../modelos-lectura';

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

export const TOKEN_REPOSITORIO_TIPOS_OBSERVACION = Symbol('TOKEN_REPOSITORIO_TIPOS_OBSERVACION');
export const TOKEN_REPOSITORIO_OBSERVACIONES = Symbol('TOKEN_REPOSITORIO_OBSERVACIONES');
