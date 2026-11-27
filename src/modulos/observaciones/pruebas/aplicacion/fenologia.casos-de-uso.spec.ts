import { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import {
    IniciarHistorialFenologicoCasoDeUso,
    RegistrarTransicionFenologicaCasoDeUso,
    CorregirHistorialFenologicoCasoDeUso,
    ConsultarEvolucionFenologicaCasoDeUso,
} from '../../aplicacion';
import {
    PeriodoFenologico,
    EvaluacionFenologica,
    ErrorAccesoDenegado,
    ErrorEstadoFenologicoInvalido,
    ErrorPeriodoFenologicoSuperpuesto,
    ErrorEmpresaInconsistente,
    ErrorTransicionFenologicaNoCronologica,
    ErrorTransicionInvalida,
    ErrorVersionConflicto,
} from '../../dominio';
import type { RepositorioPeriodosFenologicos } from '../../dominio';
import type { ProveedorContextoProductivoPuerto, ConsultaHistorialFenologicoPuerto } from '../../aplicacion/puertos';

describe('Casos de Uso de Historial Fenológico (T05)', () => {
    const empresaId = '018f3b20-1111-7000-8000-000000000001';
    const implantacionId = '018f3b20-1111-7000-8000-000000000010';
    const estadoBrotacion = '018f3b20-1111-7000-8000-000000000020';
    const estadoFloracion = '018f3b20-1111-7000-8000-000000000021';
    const estadoCitrus = '018f3b20-1111-7000-8000-000000000030';

    let repoPeriodos: jest.Mocked<RepositorioPeriodosFenologicos>;
    let proveedorContextoProductivo: jest.Mocked<ProveedorContextoProductivoPuerto>;
    let consultaHistorial: jest.Mocked<ConsultaHistorialFenologicoPuerto>;
    let generadorId: jest.Mocked<GeneradorIdentificadores>;
    let reloj: jest.Mocked<Reloj>;

    const ctxAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        empresaId,
        actorId: 'admin-1',
        roles: ['ADMINISTRADOR'],
        permisos: ['OBS-UC-002', 'OBS-UC-003', 'OBS-UC-004', 'OBS-UC-005'],
    };

    const ctxCapataz: ContextoSolicitud = {
        solicitudId: 'sol-capataz',
        empresaId,
        actorId: 'capataz-1',
        roles: ['CAPATAZ'],
        permisos: ['OBS-UC-002', 'OBS-UC-003', 'OBS-UC-005'],
    };

    const ctxSinPermiso: ContextoSolicitud = {
        solicitudId: 'sol-sin-permiso',
        empresaId,
        actorId: 'peon-1',
        roles: [],
        permisos: [],
    };

    beforeEach(() => {
        repoPeriodos = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn(),
            buscarVigentePorImplantacion: jest.fn(),
            listarPorImplantacion: jest.fn(),
        };

        proveedorContextoProductivo = {
            validarImplantacionPerteneceAEmpresa: jest
                .fn()
                .mockImplementation((_eId, impId) => Promise.resolve(impId === implantacionId)),
            validarEstadoFenologico: jest.fn().mockImplementation((_eId, estId) => {
                if (estId === estadoCitrus) {
                    return Promise.resolve({ valido: false });
                }
                return Promise.resolve({ valido: true, nombre: estId === estadoBrotacion ? 'Brotación' : 'Floración' });
            }),
            obtenerCultivoDeImplantacion: jest.fn().mockResolvedValue('cultivo-yerba'),
            obtenerNombreEstadoFenologico: jest
                .fn()
                .mockImplementation((_eId, estId) => Promise.resolve(estId === estadoBrotacion ? 'Brotación' : 'Floración')),
        };

        consultaHistorial = {
            consultarEvolucion: jest.fn().mockResolvedValue({
                implantacionId,
                periodoVigente: null,
                periodos: [],
            }),
            consultarPorId: jest.fn(),
        };

        generadorId = {
            generar: jest.fn().mockReturnValue('018f3b20-1111-7000-8000-000000000999'),
        };

        reloj = {
            ahora: jest.fn().mockReturnValue(new Date('2026-08-01T10:00:00Z')),
        };
    });

    describe('IniciarHistorialFenologicoCasoDeUso (OBS-UC-002)', () => {
        it('debe iniciar el historial fenológico si no hay período vigente', async () => {
            repoPeriodos.buscarVigentePorImplantacion.mockResolvedValue(null);

            const casoDeUso = new IniciarHistorialFenologicoCasoDeUso(
                repoPeriodos,
                proveedorContextoProductivo,
                generadorId,
                reloj,
            );

            const resultado = await casoDeUso.ejecutar(
                {
                    implantacionId,
                    estadoFenologicoId: estadoBrotacion,
                    fechaInicio: '2026-08-01',
                    evaluacion: EvaluacionFenologica.BUENA,
                },
                ctxCapataz,
            );

            expect(resultado.implantacionId).toBe(implantacionId);
            expect(resultado.estadoFenologicoId).toBe(estadoBrotacion);
            expect(resultado.esVigente).toBe(true);
            expect(repoPeriodos.guardar).toHaveBeenCalledTimes(1);
        });

        it('debe rechazar si la implantación pertenece a otra empresa', async () => {
            const casoDeUso = new IniciarHistorialFenologicoCasoDeUso(
                repoPeriodos,
                proveedorContextoProductivo,
                generadorId,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        implantacionId: 'otra-implantacion',
                        estadoFenologicoId: estadoBrotacion,
                        fechaInicio: '2026-08-01',
                    },
                    ctxAdmin,
                ),
            ).rejects.toThrow(ErrorEmpresaInconsistente);
        });

        it('debe rechazar si el estado fenológico es incompatible (OBS-BR-002)', async () => {
            const casoDeUso = new IniciarHistorialFenologicoCasoDeUso(
                repoPeriodos,
                proveedorContextoProductivo,
                generadorId,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        implantacionId,
                        estadoFenologicoId: estadoCitrus,
                        fechaInicio: '2026-08-01',
                    },
                    ctxAdmin,
                ),
            ).rejects.toThrow(ErrorEstadoFenologicoInvalido);
        });

        it('debe rechazar si ya existe un período vigente (OBS-BR-001)', async () => {
            const vigenteExistente = PeriodoFenologico.iniciar({
                id: 'periodo-1',
                empresaId,
                implantacionId,
                estadoFenologicoId: estadoBrotacion,
                fechaInicio: '2026-07-01',
            });
            repoPeriodos.buscarVigentePorImplantacion.mockResolvedValue(vigenteExistente);

            const casoDeUso = new IniciarHistorialFenologicoCasoDeUso(
                repoPeriodos,
                proveedorContextoProductivo,
                generadorId,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        implantacionId,
                        estadoFenologicoId: estadoBrotacion,
                        fechaInicio: '2026-08-01',
                    },
                    ctxAdmin,
                ),
            ).rejects.toThrow(ErrorPeriodoFenologicoSuperpuesto);
        });

        it('debe rechazar si el actor no tiene permiso', async () => {
            const casoDeUso = new IniciarHistorialFenologicoCasoDeUso(
                repoPeriodos,
                proveedorContextoProductivo,
                generadorId,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        implantacionId,
                        estadoFenologicoId: estadoBrotacion,
                        fechaInicio: '2026-08-01',
                    },
                    ctxSinPermiso,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });

    describe('RegistrarTransicionFenologicaCasoDeUso (OBS-UC-003)', () => {
        it('debe finalizar el anterior y comenzar el nuevo período vigente (OBS-BR-003)', async () => {
            const vigente = PeriodoFenologico.iniciar({
                id: 'periodo-1',
                empresaId,
                implantacionId,
                estadoFenologicoId: estadoBrotacion,
                fechaInicio: '2026-08-01',
            });
            repoPeriodos.buscarVigentePorImplantacion.mockResolvedValue(vigente);

            const casoDeUso = new RegistrarTransicionFenologicaCasoDeUso(
                repoPeriodos,
                proveedorContextoProductivo,
                generadorId,
                reloj,
            );

            const resultado = await casoDeUso.ejecutar(
                {
                    implantacionId,
                    nuevoEstadoFenologicoId: estadoFloracion,
                    fechaTransicion: '2026-08-15',
                },
                ctxCapataz,
            );

            expect(vigente.esVigente()).toBe(false);
            expect(vigente.fechaFin).toBe('2026-08-15');
            expect(resultado.esVigente).toBe(true);
            expect(resultado.estadoFenologicoId).toBe(estadoFloracion);
            expect(repoPeriodos.guardar).toHaveBeenCalledTimes(2);
        });

        it('debe rechazar si la fecha de transición es anterior al inicio del período vigente (OBS-BR-003)', async () => {
            const vigente = PeriodoFenologico.iniciar({
                id: 'periodo-1',
                empresaId,
                implantacionId,
                estadoFenologicoId: estadoBrotacion,
                fechaInicio: '2026-08-10',
            });
            repoPeriodos.buscarVigentePorImplantacion.mockResolvedValue(vigente);

            const casoDeUso = new RegistrarTransicionFenologicaCasoDeUso(
                repoPeriodos,
                proveedorContextoProductivo,
                generadorId,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        implantacionId,
                        nuevoEstadoFenologicoId: estadoFloracion,
                        fechaTransicion: '2026-08-05',
                    },
                    ctxAdmin,
                ),
            ).rejects.toThrow(ErrorTransicionFenologicaNoCronologica);
        });

        it('debe rechazar si no existe un período vigente para transicionar', async () => {
            repoPeriodos.buscarVigentePorImplantacion.mockResolvedValue(null);

            const casoDeUso = new RegistrarTransicionFenologicaCasoDeUso(
                repoPeriodos,
                proveedorContextoProductivo,
                generadorId,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        implantacionId,
                        nuevoEstadoFenologicoId: estadoFloracion,
                        fechaTransicion: '2026-08-15',
                    },
                    ctxAdmin,
                ),
            ).rejects.toThrow(ErrorTransicionInvalida);
        });
    });

    describe('CorregirHistorialFenologicoCasoDeUso (OBS-UC-004)', () => {
        it('debe permitir corregir versionando al Administrador', async () => {
            const periodo = PeriodoFenologico.iniciar({
                id: 'periodo-1',
                empresaId,
                implantacionId,
                estadoFenologicoId: estadoBrotacion,
                fechaInicio: '2026-08-01',
            });
            repoPeriodos.obtenerPorId.mockResolvedValue(periodo);

            const casoDeUso = new CorregirHistorialFenologicoCasoDeUso(repoPeriodos, proveedorContextoProductivo, reloj);

            const resultado = await casoDeUso.ejecutar(
                {
                    periodoId: 'periodo-1',
                    motivo: 'Ajuste de fecha de inicio por auditoría agronómica',
                    fechaInicio: '2026-08-02',
                    versionEsperada: 1,
                },
                ctxAdmin,
            );

            expect(resultado.version).toBe(2);
            expect(resultado.fechaInicio).toBe('2026-08-02');
            expect(repoPeriodos.guardar).toHaveBeenCalledTimes(1);
        });

        it('debe rechazar la corrección si es ejecutada por un Capataz (OBS-UC-004 @AC-03)', async () => {
            const casoDeUso = new CorregirHistorialFenologicoCasoDeUso(repoPeriodos, proveedorContextoProductivo, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        periodoId: 'periodo-1',
                        motivo: 'Intento de corrección por capataz',
                        versionEsperada: 1,
                    },
                    ctxCapataz,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe rechazar con conflicto de versión', async () => {
            const periodo = PeriodoFenologico.iniciar({
                id: 'periodo-1',
                empresaId,
                implantacionId,
                estadoFenologicoId: estadoBrotacion,
                fechaInicio: '2026-08-01',
            });
            repoPeriodos.obtenerPorId.mockResolvedValue(periodo);

            const casoDeUso = new CorregirHistorialFenologicoCasoDeUso(repoPeriodos, proveedorContextoProductivo, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        periodoId: 'periodo-1',
                        motivo: 'Motivo válido de corrección',
                        versionEsperada: 5,
                    },
                    ctxAdmin,
                ),
            ).rejects.toThrow(ErrorVersionConflicto);
        });
    });

    describe('ConsultarEvolucionFenologicaCasoDeUso (OBS-UC-005)', () => {
        it('debe consultar la evolución fenológica', async () => {
            const casoDeUso = new ConsultarEvolucionFenologicaCasoDeUso(consultaHistorial, proveedorContextoProductivo);

            const resultado = await casoDeUso.ejecutar(implantacionId, ctxCapataz);
            expect(resultado.implantacionId).toBe(implantacionId);
            expect(consultaHistorial.consultarEvolucion).toHaveBeenCalledWith(empresaId, implantacionId);
        });
    });
});
