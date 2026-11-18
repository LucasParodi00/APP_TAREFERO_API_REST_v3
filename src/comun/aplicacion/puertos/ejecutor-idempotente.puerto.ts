import { ClaveIdempotencia, HuellaSolicitud, ResultadoIdempotente } from '../../dominio';

export interface ParametrosEjecucionIdempotente<T> {
    clave?: ClaveIdempotencia | string | null;
    huella: HuellaSolicitud;
    operacionEstable: string;
    actorId: string;
    empresaId?: string | null;
    operacion: () => Promise<T>;
    serializadorRespuesta?: (resultado: T) => {
        codigoEstado?: number;
        cuerpo?: unknown;
        cabeceras?: Record<string, string>;
    };
    deserializadorRespuesta?: (resultado: ResultadoIdempotente) => T;
}

export interface RespuestaEjecucionIdempotente<T> {
    datos: T;
    fueRepetido: boolean;
    resultadoIdempotente?: ResultadoIdempotente;
}

export interface EjecutorIdempotente {
    ejecutar<T>(params: ParametrosEjecucionIdempotente<T>): Promise<RespuestaEjecucionIdempotente<T>>;
}

export const EJECUTOR_IDEMPOTENTE = Symbol('EJECUTOR_IDEMPOTENTE');

export interface LimpiadorIdempotencia {
    limpiarExpirados(limitePorLote?: number): Promise<number>;
}

export const LIMPIADOR_IDEMPOTENCIA = Symbol('LIMPIADOR_IDEMPOTENCIA');
