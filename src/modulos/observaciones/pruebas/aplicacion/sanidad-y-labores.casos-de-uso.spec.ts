import { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import {
    CrearProblemaSanitarioCasoDeUso,
    RegistrarDetalleSanitarioCasoDeUso,
    VincularSeguimientoSanitarioCasoDeUso,
    GenerarOrdenLaborDesdeObservacionCasoDeUso,
    ResolverObservacionCasoDeUso,
} from '../../aplicacion';
import {
    Observacion,
    ProblemaSanitario,
    DetalleSanitario,
    SeveridadSanitaria,
    NivelCertezaSanitaria,
    EvolucionSanitaria,
    EstadoObservacion,
    UrgenciaObservacion,
    ErrorAccesoDenegado,
    ErrorImplantacionRequerida,
    ErrorConfirmacionSanitariaNoAutorizada,
    ErrorProblemaSanitarioInvalido,
    ErrorEvidenciaInvalida,
    ErrorSeguimientoSanitarioInvalido,
} from '../../dominio';
import type { RepositorioObservaciones, RepositorioProblemasSanitarios } from '../../dominio';
import type {
    ProveedorContextoProductivoPuerto,
    ProveedorLaboresPuerto,
    ServicioArchivosObservacionesPuerto,
    ConsultaObservacionesPuerto,
} from '../../aplicacion/puertos';

describe('Casos de Uso de Sanidad, Labores y Resolución (T06, T07)', () => {
    const empresaId = '018f3b20-1111-7000-8000-000000000001';
    const observacionId = '018f3b20-1111-7000-8000-000000000010';
    const implantacionId = '018f3b20-1111-7000-8000-000000000020';
    const problemaId = '018f3b20-1111-7000-8000-000000000030';
    const cultivoYerba = '018f3b20-1111-7000-8000-000000000040';

    let repoObs: jest.Mocked<RepositorioObservaciones>;
    let repoProblemas: jest.Mocked<RepositorioProblemasSanitarios>;
    let proveedorContextoProductivo: jest.Mocked<ProveedorContextoProductivoPuerto>;
    let proveedorLabores: jest.Mocked<ProveedorLaboresPuerto>;
    let servicioArchivos: jest.Mocked<ServicioArchivosObservacionesPuerto>;
    let consultaObs: jest.Mocked<ConsultaObservacionesPuerto>;
    let generadorId: jest.Mocked<GeneradorIdentificadores>;
    let reloj: jest.Mocked<Reloj>;

    const ctxAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        empresaId,
        actorId: 'admin-1',
        roles: ['ADMINISTRADOR'],
        permisos: ['OBS-UC-007', 'OBS-UC-009', 'OBS-UC-012', 'OBS-UC-013'],
    };

    const ctxCapataz: ContextoSolicitud = {
        solicitudId: 'sol-capataz',
        empresaId,
        actorId: 'capataz-1',
        roles: ['CAPATAZ'],
        permisos: ['OBS-UC-007', 'OBS-UC-009', 'OBS-UC-012', 'OBS-UC-013'],
    };

    const ctxSinPermiso: ContextoSolicitud = {
        solicitudId: 'sol-sin-permiso',
        empresaId,
        actorId: 'user-sin-rol',
        roles: [],
        permisos: [],
    };

    beforeEach(() => {
        repoObs = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn(),
        };

        repoProblemas = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn(),
            buscarPorNombre: jest.fn(),
            listarPorEmpresa: jest.fn(),
            contarPorEmpresa: jest.fn(),
        };

        proveedorContextoProductivo = {
            validarImplantacionPerteneceAEmpresa: jest.fn().mockResolvedValue(true),
            validarEstadoFenologico: jest.fn().mockResolvedValue({ valido: true }),
            obtenerCultivoDeImplantacion: jest.fn().mockResolvedValue(cultivoYerba),
            obtenerNombreEstadoFenologico: jest.fn().mockResolvedValue('Brotación'),
        };

        proveedorLabores = {
            generarOrdenLabor: jest.fn().mockResolvedValue({
                ordenId: 'orden-1',
                numeroOrden: 'ORD-001',
                observacionId,
                prioridad: 'ALTA',
                campaniaId: 'campania-2026',
                estado: 'PENDIENTE',
            }),
        };

        servicioArchivos = {
            validarArchivoPerteneceAEmpresa: jest
                .fn()
                .mockImplementation((_eId, aId) => Promise.resolve(aId === 'archivo-valido')),
        };

        consultaObs = {
            listar: jest.fn(),
            consultarPorId: jest.fn().mockResolvedValue(null),
        };

        generadorId = {
            generar: jest.fn().mockReturnValue('018f3b20-1111-7000-8000-000000000999'),
        };

        reloj = {
            ahora: jest.fn().mockReturnValue(new Date('2026-08-01T10:00:00Z')),
        };
    });

    describe('CrearProblemaSanitarioCasoDeUso', () => {
        it('debe crear un problema sanitario nuevo', async () => {
            repoProblemas.buscarPorNombre.mockResolvedValue(null);

            const casoDeUso = new CrearProblemaSanitarioCasoDeUso(repoProblemas, generadorId, reloj);
            const resultado = await casoDeUso.ejecutar(
                {
                    nombre: 'Rulo de la Yerba Mate',
                    descripcion: 'Plaga',
                    cultivoIds: [cultivoYerba],
                },
                ctxAdmin,
            );

            expect(resultado.nombre).toBe('Rulo de la Yerba Mate');
            expect(resultado.cultivoIds).toEqual([cultivoYerba]);
            expect(repoProblemas.guardar).toHaveBeenCalledTimes(1);
        });

        it('debe rechazar problema con nombre duplicado', async () => {
            const existente = ProblemaSanitario.crear({
                id: 'existente-1',
                empresaId,
                nombre: 'Rulo de la Yerba Mate',
                cultivoIds: [cultivoYerba],
            });
            repoProblemas.buscarPorNombre.mockResolvedValue(existente);

            const casoDeUso = new CrearProblemaSanitarioCasoDeUso(repoProblemas, generadorId, reloj);
            await expect(
                casoDeUso.ejecutar(
                    {
                        nombre: 'Rulo de la Yerba Mate',
                        cultivoIds: [cultivoYerba],
                    },
                    ctxAdmin,
                ),
            ).rejects.toThrow(ErrorProblemaSanitarioInvalido);
        });
    });

    describe('RegistrarDetalleSanitarioCasoDeUso (OBS-UC-007)', () => {
        it('debe registrar un detalle sanitario sobre una observación con implantación (OBS-BR-012)', async () => {
            const obs = Observacion.registrar({
                id: observacionId,
                empresaId,
                tipoObservacionId: 'tipo-sanitario',
                nota: 'Presencia de plagas',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date(),
                registradoPorCuentaId: 'cuenta-1',
                implantacionId,
            });
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const problema = ProblemaSanitario.crear({
                id: problemaId,
                empresaId,
                nombre: 'Rulo',
                cultivoIds: [cultivoYerba],
            });
            repoProblemas.obtenerPorId.mockResolvedValue(problema);

            const casoDeUso = new RegistrarDetalleSanitarioCasoDeUso(
                repoObs,
                repoProblemas,
                proveedorContextoProductivo,
                consultaObs,
                reloj,
            );

            const res = await casoDeUso.ejecutar(
                {
                    observacionId,
                    sintomas: 'Hojas dobladas con ninfas',
                    problemaSanitarioId: problemaId,
                    severidad: SeveridadSanitaria.MODERADA,
                    nivelCerteza: NivelCertezaSanitaria.CAUSA_SOSPECHADA,
                },
                ctxCapataz,
            );

            expect(res.id).toBe(observacionId);
            expect(obs.detalleSanitario).not.toBeNull();
            expect(obs.detalleSanitario?.sintomas).toBe('Hojas dobladas con ninfas');
            expect(repoObs.guardar).toHaveBeenCalledWith(obs);
        });

        it('debe rechazar registrar detalle sanitario si la observación no tiene implantación (OBS-BR-012)', async () => {
            const obsSinImplantacion = Observacion.registrar({
                id: observacionId,
                empresaId,
                tipoObservacionId: 'tipo-sanitario',
                nota: 'Hojas secas en callejón',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: new Date(),
                registradoPorCuentaId: 'cuenta-1',
                ubicacionDescripcion: 'Callejón',
            });
            repoObs.obtenerPorId.mockResolvedValue(obsSinImplantacion);

            const casoDeUso = new RegistrarDetalleSanitarioCasoDeUso(
                repoObs,
                repoProblemas,
                proveedorContextoProductivo,
                consultaObs,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        observacionId,
                        sintomas: 'Síntomas',
                        nivelCerteza: NivelCertezaSanitaria.SOLO_HALLAZGO,
                    },
                    ctxCapataz,
                ),
            ).rejects.toThrow(ErrorImplantacionRequerida);
        });

        it('debe rechazar confirmación de causa si el actor no está autorizado (OBS-BR-017)', async () => {
            const obs = Observacion.registrar({
                id: observacionId,
                empresaId,
                tipoObservacionId: 'tipo-sanitario',
                nota: 'Observación',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date(),
                registradoPorCuentaId: 'cuenta-1',
                implantacionId,
            });
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const casoDeUso = new RegistrarDetalleSanitarioCasoDeUso(
                repoObs,
                repoProblemas,
                proveedorContextoProductivo,
                consultaObs,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        observacionId,
                        sintomas: 'Hojas con marchitamiento bacteriano confirmado',
                        nivelCerteza: NivelCertezaSanitaria.CAUSA_CONFIRMADA,
                    },
                    ctxSinPermiso,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe rechazar problema que no aplica al cultivo de la implantación (OBS-BR-014)', async () => {
            const obs = Observacion.registrar({
                id: observacionId,
                empresaId,
                tipoObservacionId: 'tipo-sanitario',
                nota: 'Observación',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date(),
                registradoPorCuentaId: 'cuenta-1',
                implantacionId,
            });
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const problemaCitrus = ProblemaSanitario.crear({
                id: problemaId,
                empresaId,
                nombre: 'Cancrosis',
                cultivoIds: ['cultivo-citrus'],
            });
            repoProblemas.obtenerPorId.mockResolvedValue(problemaCitrus);

            const casoDeUso = new RegistrarDetalleSanitarioCasoDeUso(
                repoObs,
                repoProblemas,
                proveedorContextoProductivo,
                consultaObs,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        observacionId,
                        sintomas: 'Cancros',
                        problemaSanitarioId: problemaId,
                        nivelCerteza: NivelCertezaSanitaria.CAUSA_SOSPECHADA,
                    },
                    ctxCapataz,
                ),
            ).rejects.toThrow(ErrorProblemaSanitarioInvalido);
        });
    });

    describe('VincularSeguimientoSanitarioCasoDeUso (OBS-UC-009)', () => {
        it('debe vincular un seguimiento sanitario y validar evidencias privadas (OBS-BR-013, OBS-BR-018)', async () => {
            const obs = Observacion.registrar({
                id: observacionId,
                empresaId,
                tipoObservacionId: 'tipo-sanitario',
                nota: 'Presencia de plagas',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date(),
                registradoPorCuentaId: 'cuenta-1',
                implantacionId,
            });
            obs.incorporarDetalleSanitario(
                DetalleSanitario.crear({
                    sintomas: 'Manchas foliares',
                    nivelCerteza: NivelCertezaSanitaria.SOLO_HALLAZGO,
                }),
            );
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const casoDeUso = new VincularSeguimientoSanitarioCasoDeUso(repoObs, servicioArchivos, generadorId, reloj);

            const res = await casoDeUso.ejecutar(
                {
                    observacionId,
                    evaluacion: 'Baja densidad de insectos tras aplicación',
                    evolucion: EvolucionSanitaria.FAVORABLE,
                    archivoIds: ['archivo-valido'],
                },
                ctxCapataz,
            );

            expect(res.evaluacion).toBe('Baja densidad de insectos tras aplicación');
            expect(res.evolucion).toBe(EvolucionSanitaria.FAVORABLE);
            expect(obs.seguimientos).toHaveLength(1);
            expect(repoObs.guardar).toHaveBeenCalledWith(obs);
        });

        it('debe rechazar si la evidencia pertenece a otra empresa (OBS-BR-013)', async () => {
            const obs = Observacion.registrar({
                id: observacionId,
                empresaId,
                tipoObservacionId: 'tipo-sanitario',
                nota: 'Presencia de plagas',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date(),
                registradoPorCuentaId: 'cuenta-1',
                implantacionId,
            });
            obs.incorporarDetalleSanitario(
                DetalleSanitario.crear({
                    sintomas: 'Manchas',
                    nivelCerteza: NivelCertezaSanitaria.SOLO_HALLAZGO,
                }),
            );
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const casoDeUso = new VincularSeguimientoSanitarioCasoDeUso(repoObs, servicioArchivos, generadorId, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        observacionId,
                        evaluacion: 'Evaluación',
                        evolucion: EvolucionSanitaria.ESTABLE,
                        archivoIds: ['archivo-ajeno'],
                    },
                    ctxCapataz,
                ),
            ).rejects.toThrow(ErrorEvidenciaInvalida);
        });
    });

    describe('GenerarOrdenLaborDesdeObservacionCasoDeUso (OBS-UC-012)', () => {
        it('debe derivar contexto a LAB y pasar la observación a EN_ATENCION (OBS-BR-020, OBS-BR-021)', async () => {
            const obs = Observacion.registrar({
                id: observacionId,
                empresaId,
                tipoObservacionId: 'tipo-1',
                nota: 'Ataque fuerte de ácaros',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date(),
                registradoPorCuentaId: 'cuenta-1',
                implantacionId,
            });
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const casoDeUso = new GenerarOrdenLaborDesdeObservacionCasoDeUso(repoObs, proveedorLabores, reloj);

            const res = await casoDeUso.ejecutar(
                {
                    observacionId,
                    tipoLaborId: 'tipo-labor-aplicacion',
                },
                ctxCapataz,
            );

            expect(res.ordenId).toBe('orden-1');
            expect(proveedorLabores.generarOrdenLabor).toHaveBeenCalledWith(
                expect.objectContaining({
                    empresaId,
                    observacionId,
                    tipoLaborId: 'tipo-labor-aplicacion',
                    urgencia: UrgenciaObservacion.ALTA,
                }),
            );
            expect(obs.estado).toBe(EstadoObservacion.EN_ATENCION);
            expect(repoObs.guardar).toHaveBeenCalledWith(obs);
        });

        it('si LAB rechaza la creación, OBS no muta de estado (OBS-BR-021)', async () => {
            const obs = Observacion.registrar({
                id: observacionId,
                empresaId,
                tipoObservacionId: 'tipo-1',
                nota: 'Nota',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: new Date(),
                registradoPorCuentaId: 'cuenta-1',
                implantacionId,
            });
            repoObs.obtenerPorId.mockResolvedValue(obs);

            proveedorLabores.generarOrdenLabor.mockRejectedValue(new Error('LAB_CAMPANIA_NO_RESUELTA'));

            const casoDeUso = new GenerarOrdenLaborDesdeObservacionCasoDeUso(repoObs, proveedorLabores, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        observacionId,
                        tipoLaborId: 'labor-1',
                    },
                    ctxCapataz,
                ),
            ).rejects.toThrow('LAB_CAMPANIA_NO_RESUELTA');

            expect(obs.estado).toBe(EstadoObservacion.REGISTRADA);
        });
    });

    describe('ResolverObservacionCasoDeUso (OBS-UC-013)', () => {
        it('debe resolver la observación confirmando explícitamente con motivo (OBS-BR-022, OBS-BR-024)', async () => {
            const obs = Observacion.registrar({
                id: observacionId,
                empresaId,
                tipoObservacionId: 'tipo-1',
                nota: 'Cerca perimetral rota',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date(),
                registradoPorCuentaId: 'cuenta-1',
                implantacionId,
            });
            obs.marcarEnAtencion();
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const casoDeUso = new ResolverObservacionCasoDeUso(repoObs, consultaObs, reloj);
            const res = await casoDeUso.ejecutar(
                {
                    observacionId,
                    motivo: 'Alambrado reparado y verificado en campo',
                    versionEsperada: 1,
                },
                ctxAdmin,
            );

            expect(obs.estado).toBe(EstadoObservacion.RESUELTA);
            expect(obs.version).toBe(2);
            expect(obs.motivoResolucion).toBe('Alambrado reparado y verificado en campo');
            expect(repoObs.guardar).toHaveBeenCalledWith(obs);
        });
    });
});
