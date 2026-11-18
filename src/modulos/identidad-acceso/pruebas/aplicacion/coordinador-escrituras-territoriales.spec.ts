import { CoordinadorEscriturasTerritoriales } from '../../aplicacion/servicios/coordinador-escrituras-territoriales';
import {
    EjecutorIdempotente,
    UnidadTransaccional,
    ContextoSolicitud,
} from '../../../../comun/aplicacion';
import {
    HuellaSolicitud,
    ErrorConflictoIdempotencia,
    ErrorOperacionIdempotenteEnCurso,
} from '../../../../comun/dominio';
import { AsignarCapatazAChacra } from '../../aplicacion/comandos/asignar-capataz-a-chacra.caso-de-uso';
import { InactivarAsignacionTerritorial } from '../../aplicacion/comandos/inactivar-asignacion-territorial.caso-de-uso';
import { ReactivarAsignacionTerritorial } from '../../aplicacion/comandos/reactivar-asignacion-territorial.caso-de-uso';
import { AsignacionTerritorialLectura } from '../../aplicacion/puertos/consulta-asignaciones-territoriales.puerto';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';

describe('T11 — Coordinador de Escrituras Territoriales (Idempotencia y Transacciones D-05)', () => {
    let coordinador: CoordinadorEscriturasTerritoriales;
    let casoUsoAsignarMock: jest.Mocked<AsignarCapatazAChacra>;
    let casoUsoInactivarMock: jest.Mocked<InactivarAsignacionTerritorial>;
    let casoUsoReactivarMock: jest.Mocked<ReactivarAsignacionTerritorial>;
    let unidadTransaccionalMock: jest.Mocked<UnidadTransaccional>;

    // En memoria simulación del ejecutor idempotente
    class EjecutorIdempotenteEnMemoria implements EjecutorIdempotente {
        public storage = new Map<string, any>();
        public enProceso = new Set<string>();

        async ejecutar<T>(params: any): Promise<any> {
            if (!params.clave) {
                const datos = await params.operacion();
                return { datos, fueRepetido: false };
            }

            const claveCompuesta = `${params.empresaId}:${params.actorId}:${params.operacionEstable}:${params.clave}`;

            if (this.enProceso.has(claveCompuesta)) {
                throw new ErrorOperacionIdempotenteEnCurso('Operación en curso');
            }

            if (this.storage.has(claveCompuesta)) {
                const registro = this.storage.get(claveCompuesta);
                if (registro.huella !== params.huella.valor) {
                    throw new ErrorConflictoIdempotencia('Huella diferente para la misma clave');
                }
                const datos = params.deserializadorRespuesta
                    ? params.deserializadorRespuesta(registro.resultado)
                    : registro.resultado.cuerpo;
                return { datos, fueRepetido: true };
            }

            this.enProceso.add(claveCompuesta);
            try {
                const datos = await params.operacion();
                const serializado = params.serializadorRespuesta
                    ? params.serializadorRespuesta(datos)
                    : { cuerpo: datos };
                this.storage.set(claveCompuesta, {
                    huella: params.huella.valor,
                    resultado: serializado,
                });
                return { datos, fueRepetido: false };
            } finally {
                this.enProceso.delete(claveCompuesta);
            }
        }
    }

    let ejecutorIdempotente: EjecutorIdempotenteEnMemoria;

    const EMPRESA_ID = '01933b45-1234-7000-8000-000000000001';
    const ACTOR_ID = '01933b45-1234-7000-8000-000000000002';
    const CUENTA_ID = '01933b45-1234-7000-8000-000000000003';
    const CHACRA_ID = '01933b45-1234-7000-8000-000000000004';
    const ASIGNACION_ID = '01933b45-1234-7000-8000-000000000005';

    const contexto: ContextoSolicitud = {
        solicitudId: '01933b45-1234-7000-8000-000000000099',
        actorId: ACTOR_ID,
        empresaId: EMPRESA_ID,
        roles: ['ADMINISTRADOR'],
        permisos: ['ACC-UC-013', 'ACC-UC-014', 'ACC-UC-015'],
    };

    const lecturaEsperada: AsignacionTerritorialLectura = {
        id: ASIGNACION_ID,
        empresaId: EMPRESA_ID,
        cuentaEmpresaId: CUENTA_ID,
        chacraId: CHACRA_ID,
        estado: EstadoAsignacionTerritorial.ACTIVA,
        version: 1,
        creadoEn: new Date('2026-11-18T10:00:00.000Z'),
        actualizadoEn: new Date('2026-11-18T10:00:00.000Z'),
    };

    beforeEach(() => {
        casoUsoAsignarMock = {
            ejecutar: jest.fn(),
        } as unknown as jest.Mocked<AsignarCapatazAChacra>;

        casoUsoInactivarMock = {
            ejecutar: jest.fn(),
        } as unknown as jest.Mocked<InactivarAsignacionTerritorial>;

        casoUsoReactivarMock = {
            ejecutar: jest.fn(),
        } as unknown as jest.Mocked<ReactivarAsignacionTerritorial>;

        unidadTransaccionalMock = {
            ejecutar: jest.fn().mockImplementation((fn: () => Promise<any>) => fn()),
        };

        ejecutorIdempotente = new EjecutorIdempotenteEnMemoria();

        coordinador = new CoordinadorEscriturasTerritoriales(
            ejecutorIdempotente,
            casoUsoAsignarMock,
            casoUsoInactivarMock,
            casoUsoReactivarMock,
            unidadTransaccionalMock,
        );
    });

    describe('asignarCapatazAChacra', () => {
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: `/empresas/${EMPRESA_ID}/asignaciones-territoriales`,
            cuerpo: { cuentaEmpresaId: CUENTA_ID, chacraId: CHACRA_ID },
        });

        it('debe ejecutar la primera vez, envolver en transacción y guardar idempotencia', async () => {
            casoUsoAsignarMock.ejecutar.mockResolvedValueOnce(lecturaEsperada);

            const respuesta = await coordinador.asignarCapatazAChacra({
                comando: { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_ID, chacraId: CHACRA_ID },
                contexto,
                claveIdempotencia: 'clave-123',
                huella,
            });

            expect(respuesta.fueRepetido).toBe(false);
            expect(respuesta.datos).toEqual(lecturaEsperada);
            expect(unidadTransaccionalMock.ejecutar).toHaveBeenCalledTimes(1);
            expect(casoUsoAsignarMock.ejecutar).toHaveBeenCalledTimes(1);
        });

        it('debe devolver la respuesta almacenada en una repetición idéntica sin reejecutar el CU', async () => {
            casoUsoAsignarMock.ejecutar.mockResolvedValueOnce(lecturaEsperada);

            // Primer llamado
            await coordinador.asignarCapatazAChacra({
                comando: { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_ID, chacraId: CHACRA_ID },
                contexto,
                claveIdempotencia: 'clave-123',
                huella,
            });

            // Segundo llamado idéntico
            const replay = await coordinador.asignarCapatazAChacra({
                comando: { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_ID, chacraId: CHACRA_ID },
                contexto,
                claveIdempotencia: 'clave-123',
                huella,
            });

            expect(replay.fueRepetido).toBe(true);
            expect(replay.datos).toEqual(lecturaEsperada);
            expect(casoUsoAsignarMock.ejecutar).toHaveBeenCalledTimes(1); // No se volvió a llamar
        });

        it('debe rechazar con ErrorConflictoIdempotencia si se reutiliza la clave con carga distinta', async () => {
            casoUsoAsignarMock.ejecutar.mockResolvedValueOnce(lecturaEsperada);

            await coordinador.asignarCapatazAChacra({
                comando: { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_ID, chacraId: CHACRA_ID },
                contexto,
                claveIdempotencia: 'clave-123',
                huella,
            });

            const otraHuella = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: `/empresas/${EMPRESA_ID}/asignaciones-territoriales`,
                cuerpo: { cuentaEmpresaId: CUENTA_ID, chacraId: 'otra-chacra' },
            });

            await expect(
                coordinador.asignarCapatazAChacra({
                    comando: { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_ID, chacraId: 'otra-chacra' },
                    contexto,
                    claveIdempotencia: 'clave-123',
                    huella: otraHuella,
                }),
            ).rejects.toThrow(ErrorConflictoIdempotencia);
        });

        it('debe abortar la transacción y no almacenar idempotencia ante un error en el caso de uso', async () => {
            casoUsoAsignarMock.ejecutar.mockRejectedValueOnce(new Error('Falla en base de datos'));

            await expect(
                coordinador.asignarCapatazAChacra({
                    comando: { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_ID, chacraId: CHACRA_ID },
                    contexto,
                    claveIdempotencia: 'clave-123',
                    huella,
                }),
            ).rejects.toThrow('Falla en base de datos');

            // La clave no debe quedar guardada
            expect(ejecutorIdempotente.storage.size).toBe(0);
        });
    });

    describe('inactivar y reactivar', () => {
        it('debe coordinar inactivación con transacción e idempotencia', async () => {
            const huellaInactivar = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: `/empresas/${EMPRESA_ID}/asignaciones-territoriales/${ASIGNACION_ID}/inactivar`,
            });
            const lecturaInactiva = { ...lecturaEsperada, estado: EstadoAsignacionTerritorial.INACTIVA, version: 2 };
            casoUsoInactivarMock.ejecutar.mockResolvedValueOnce(lecturaInactiva);

            const respuesta = await coordinador.inactivarAsignacionTerritorial({
                comando: { empresaId: EMPRESA_ID, asignacionId: ASIGNACION_ID, versionEsperada: 1 },
                contexto,
                claveIdempotencia: 'clave-inact-1',
                huella: huellaInactivar,
            });

            expect(respuesta.fueRepetido).toBe(false);
            expect(respuesta.datos.estado).toBe('INACTIVA');
            expect(respuesta.datos.version).toBe(2);
            expect(unidadTransaccionalMock.ejecutar).toHaveBeenCalled();
        });

        it('debe coordinar reactivación con transacción e idempotencia', async () => {
            const huellaReactivar = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: `/empresas/${EMPRESA_ID}/asignaciones-territoriales/${ASIGNACION_ID}/reactivar`,
            });
            const lecturaReactivada = { ...lecturaEsperada, estado: EstadoAsignacionTerritorial.ACTIVA, version: 3 };
            casoUsoReactivarMock.ejecutar.mockResolvedValueOnce(lecturaReactivada);

            const respuesta = await coordinador.reactivarAsignacionTerritorial({
                comando: { empresaId: EMPRESA_ID, asignacionId: ASIGNACION_ID, versionEsperada: 2 },
                contexto,
                claveIdempotencia: 'clave-react-1',
                huella: huellaReactivar,
            });

            expect(respuesta.fueRepetido).toBe(false);
            expect(respuesta.datos.estado).toBe('ACTIVA');
            expect(respuesta.datos.version).toBe(3);
            expect(unidadTransaccionalMock.ejecutar).toHaveBeenCalled();
        });
    });
});
