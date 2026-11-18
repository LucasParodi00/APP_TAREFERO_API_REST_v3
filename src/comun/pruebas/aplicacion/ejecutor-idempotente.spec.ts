import {
    EjecutorIdempotente,
    EJECUTOR_IDEMPOTENTE,
    LimpiadorIdempotencia,
    LIMPIADOR_IDEMPOTENCIA,
    ParametrosEjecucionIdempotente,
    RespuestaEjecucionIdempotente,
} from '../../aplicacion';
import { ClaveIdempotencia, HuellaSolicitud, ResultadoIdempotente } from '../../dominio';

describe('Aplicación Común — Puertos y Modelos de Idempotencia (T02)', () => {
    it('debe exponer los símbolos de inyección para el ejecutor y el limpiador de idempotencia', () => {
        expect(EJECUTOR_IDEMPOTENTE).toBeDefined();
        expect(typeof EJECUTOR_IDEMPOTENTE).toBe('symbol');
        expect(LIMPIADOR_IDEMPOTENCIA).toBeDefined();
        expect(typeof LIMPIADOR_IDEMPOTENCIA).toBe('symbol');
    });

    it('debe permitir implementar un EjecutorIdempotente que ejecute directamente cuando no hay clave', async () => {
        let ejecutoCallback = false;

        class EjecutorEnMemoria implements EjecutorIdempotente {
            async ejecutar<T>(params: ParametrosEjecucionIdempotente<T>): Promise<RespuestaEjecucionIdempotente<T>> {
                if (!params.clave) {
                    const datos = await params.operacion();
                    return { datos, fueRepetido: false };
                }
                const datos = await params.operacion();
                return { datos, fueRepetido: false };
            }
        }

        const ejecutor = new EjecutorEnMemoria();
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/prueba',
            cuerpo: { test: 1 },
        });

        const resultado = await ejecutor.ejecutar({
            huella,
            operacionEstable: 'prueba.ejecutar',
            actorId: 'usuario-01',
            operacion: async () => {
                await Promise.resolve();
                ejecutoCallback = true;
                return { id: 'creado-123' };
            },
        });

        expect(resultado.datos).toEqual({ id: 'creado-123' });
        expect(resultado.fueRepetido).toBe(false);
        expect(ejecutoCallback).toBe(true);
    });

    it('debe permitir tipar y utilizar el contrato de LimpiadorIdempotencia', async () => {
        class LimpiadorEnMemoria implements LimpiadorIdempotencia {
            async limpiarExpirados(limitePorLote = 100): Promise<number> {
                await Promise.resolve();
                return limitePorLote > 0 ? 5 : 0;
            }
        }

        const limpiador = new LimpiadorEnMemoria();
        const cantidadEliminada = await limpiador.limpiarExpirados(50);
        expect(cantidadEliminada).toBe(5);
    });

    it('debe soportar deserialización de ResultadoIdempotente para replaying', async () => {
        const respuestaAlmacenada = ResultadoIdempotente.crear({
            codigoEstado: 200,
            cuerpo: { id: 'replayed-999', valor: 'ok' },
            cabeceras: { 'x-version': '1.0' },
        });

        class EjecutorReplay implements EjecutorIdempotente {
            async ejecutar<T>(params: ParametrosEjecucionIdempotente<T>): Promise<RespuestaEjecucionIdempotente<T>> {
                await Promise.resolve();
                const datos = params.deserializadorRespuesta
                    ? params.deserializadorRespuesta(respuestaAlmacenada)
                    : (respuestaAlmacenada.cuerpo as T);
                return { datos, fueRepetido: true };
            }
        }

        const ejecutor = new EjecutorReplay();
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/replay',
        });
        const clave = new ClaveIdempotencia('req-replay-1');

        interface MiDto {
            id: string;
            valor: string;
        }

        const res = await ejecutor.ejecutar<MiDto>({
            clave,
            huella,
            operacionEstable: 'prueba.replay',
            actorId: 'actor-1',
            operacion: async () => {
                await Promise.resolve();
                return { id: 'nuevo', valor: 'no_deberia' };
            },
            deserializadorRespuesta: (r) => r.cuerpo as MiDto,
        });

        expect(res.fueRepetido).toBe(true);
        expect(res.datos.id).toBe('replayed-999');
    });
});
