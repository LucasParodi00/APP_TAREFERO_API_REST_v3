/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import {
    ContextoSolicitud,
    EjecutorIdempotente,
    ParametrosEjecucionIdempotente,
    RespuestaEjecucionIdempotente,
    UnidadTransaccional,
} from '../../../../comun/aplicacion';
import { HuellaSolicitud, ResultadoIdempotente, ErrorConflictoIdempotencia } from '../../../../comun/dominio';
import {
    CoordinadorEscriturasContextoProductivo,
    ParametrosCoordinadorEscritura,
} from '../../aplicacion/servicios/coordinador-escrituras-contexto-productivo';
import { CrearCultivoCasoDeUso, ParametrosCrearCultivo } from '../../aplicacion/comandos/crear-cultivo.caso-de-uso';
import {
    ReordenarEstadosFenologicosCasoDeUso,
    ParametrosReordenarEstadosFenologicos,
} from '../../aplicacion/comandos/reordenar-estados-fenologicos.caso-de-uso';
import { CultivoResumenLectura, EstadoFenologicoLectura } from '../../aplicacion/modelos-lectura';
import { EstadoCultivo, EstadoFenologicoEntidad } from '../../dominio/enumeraciones';

class UnidadTransaccionalFalsa implements UnidadTransaccional {
    public ejecuciones = 0;
    public rollbacks = 0;

    async ejecutar<T>(operacion: () => Promise<T>): Promise<T> {
        this.ejecuciones++;
        try {
            return await operacion();
        } catch (error) {
            this.rollbacks++;
            throw error;
        }
    }
}

class EjecutorIdempotenteFalso implements EjecutorIdempotente {
    private registros = new Map<string, { huella: string; respuesta: ResultadoIdempotente }>();

    async ejecutar<T>(params: ParametrosEjecucionIdempotente<T>): Promise<RespuestaEjecucionIdempotente<T>> {
        const clave = typeof params.clave === 'string' ? params.clave : params.clave?.valor;
        if (!clave) {
            const res = await params.operacion();
            return { datos: res, fueRepetido: false };
        }

        const existente = this.registros.get(clave);
        if (existente) {
            if (existente.huella !== params.huella.valor) {
                throw new ErrorConflictoIdempotencia(
                    'Se detectó un reintento con la misma clave de idempotencia pero distinta huella de solicitud.',
                );
            }
            const deserializado = params.deserializadorRespuesta
                ? params.deserializadorRespuesta(existente.respuesta)
                : (existente.respuesta.cuerpo as T);
            return {
                datos: deserializado,
                fueRepetido: true,
                resultadoIdempotente: existente.respuesta,
            };
        }

        const res = await params.operacion();
        const serialized = params.serializadorRespuesta ? params.serializadorRespuesta(res) : { cuerpo: res };
        const resultadoIdem = ResultadoIdempotente.crear({
            codigoEstado: serialized.codigoEstado ?? 200,
            cuerpo: serialized.cuerpo,
            cabeceras: serialized.cabeceras ?? {},
        });
        this.registros.set(clave, { huella: params.huella.valor, respuesta: resultadoIdem });

        return {
            datos: res,
            fueRepetido: false,
            resultadoIdempotente: resultadoIdem,
        };
    }
}

describe('T12 — Aplicación: Transacción e idempotencia en escrituras (D-04, CUL-BR-029)', () => {
    let unidadTransaccional: UnidadTransaccionalFalsa;
    let ejecutorIdempotente: EjecutorIdempotenteFalso;
    let coordinador: CoordinadorEscriturasContextoProductivo;

    let casoUsoCrearCultivo: jest.Mocked<CrearCultivoCasoDeUso>;
    let casoUsoReordenarEstados: jest.Mocked<ReordenarEstadosFenologicosCasoDeUso>;

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'usr-admin',
        empresaId: randomUUID(),
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-001', 'CUL-UC-013'],
    };

    beforeEach(() => {
        unidadTransaccional = new UnidadTransaccionalFalsa();
        ejecutorIdempotente = new EjecutorIdempotenteFalso();

        casoUsoCrearCultivo = {
            ejecutar: jest.fn(),
        } as unknown as jest.Mocked<CrearCultivoCasoDeUso>;

        casoUsoReordenarEstados = {
            ejecutar: jest.fn(),
        } as unknown as jest.Mocked<ReordenarEstadosFenologicosCasoDeUso>;

        coordinador = new CoordinadorEscriturasContextoProductivo({
            ejecutorIdempotente,
            unidadTransaccional,
            casoUsoCrearCultivo,
            casoUsoReordenarEstados,
        });
    });

    describe('Idempotencia', () => {
        it('Primera ejecución guarda el resultado y devuelve fueRepetido: false', async () => {
            const cultivoMock: CultivoResumenLectura = {
                id: randomUUID(),
                codigo: 'YERBA',
                nombre: 'Yerba',
                estado: EstadoCultivo.ACTIVO,
            };
            casoUsoCrearCultivo.ejecutar.mockResolvedValue(cultivoMock);

            const claveIdem = 'key-12345';
            const huella = new HuellaSolicitud('hash-a');

            const params: ParametrosCoordinadorEscritura<ParametrosCrearCultivo> = {
                comando: {
                    contexto: contextoAdmin,
                    codigo: 'YERBA',
                    nombre: 'Yerba',
                },
                claveIdempotencia: claveIdem,
                huella,
            };

            const res1 = await coordinador.crearCultivo(params);
            expect(res1.fueRepetido).toBe(false);
            expect(res1.datos.codigo).toBe('YERBA');
            expect(casoUsoCrearCultivo.ejecutar).toHaveBeenCalledTimes(1);

            // Replay con misma clave y misma huella
            const res2 = await coordinador.crearCultivo(params);
            expect(res2.fueRepetido).toBe(true);
            expect(res2.datos.codigo).toBe('YERBA');
            expect(casoUsoCrearCultivo.ejecutar).toHaveBeenCalledTimes(1); // No re-ejecuta
        });

        it('Replay con misma clave pero distinta huella arroja ErrorConflictoIdempotencia', async () => {
            casoUsoCrearCultivo.ejecutar.mockResolvedValue({
                id: randomUUID(),
                codigo: 'TE',
                nombre: 'Té',
                estado: EstadoCultivo.ACTIVO,
            });

            const claveIdem = 'key-conflict';
            const huellaA = new HuellaSolicitud('hash-a');
            const huellaB = new HuellaSolicitud('hash-b');

            await coordinador.crearCultivo({
                comando: { contexto: contextoAdmin, codigo: 'TE', nombre: 'Té' },
                claveIdempotencia: claveIdem,
                huella: huellaA,
            });

            await expect(
                coordinador.crearCultivo({
                    comando: { contexto: contextoAdmin, codigo: 'TE', nombre: 'Té Modificado' },
                    claveIdempotencia: claveIdem,
                    huella: huellaB,
                }),
            ).rejects.toThrow(ErrorConflictoIdempotencia);
        });
    });

    describe('Transaccionalidad y Rollback', () => {
        it('Ejecuta la mutación dentro de la UnidadTransaccional', async () => {
            const reordenadosMock: EstadoFenologicoLectura[] = [
                {
                    id: randomUUID(),
                    empresaId: contextoAdmin.empresaId!,
                    cultivoId: randomUUID(),
                    codigo: 'E1',
                    nombre: 'Estado 1',
                    descripcion: null,
                    orden: 1,
                    estado: EstadoFenologicoEntidad.ACTIVO,
                },
            ];
            casoUsoReordenarEstados.ejecutar.mockResolvedValue(reordenadosMock);

            const params: ParametrosCoordinadorEscritura<ParametrosReordenarEstadosFenologicos> = {
                comando: {
                    contexto: contextoAdmin,
                    empresaId: contextoAdmin.empresaId!,
                    cultivoId: randomUUID(),
                    items: [{ id: randomUUID(), nuevoOrden: 1 }],
                },
                huella: new HuellaSolicitud('hash-reordenar'),
            };

            const res = await coordinador.reordenarEstadosFenologicos(params);
            expect(res.datos).toHaveLength(1);
            expect(unidadTransaccional.ejecuciones).toBe(1);
            expect(unidadTransaccional.rollbacks).toBe(0);
        });

        it('Registra rollback si la operación falla dentro de la transacción', async () => {
            casoUsoReordenarEstados.ejecutar.mockRejectedValue(new Error('Falla en BD'));

            const params: ParametrosCoordinadorEscritura<ParametrosReordenarEstadosFenologicos> = {
                comando: {
                    contexto: contextoAdmin,
                    empresaId: contextoAdmin.empresaId!,
                    cultivoId: randomUUID(),
                    items: [{ id: randomUUID(), nuevoOrden: 1 }],
                },
                huella: new HuellaSolicitud('hash-fail'),
            };

            await expect(coordinador.reordenarEstadosFenologicos(params)).rejects.toThrow('Falla en BD');
            expect(unidadTransaccional.ejecuciones).toBe(1);
            expect(unidadTransaccional.rollbacks).toBe(1);
        });
    });
});
