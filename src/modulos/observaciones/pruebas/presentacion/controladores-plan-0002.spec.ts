import { Response } from 'express';
import { ControladorFenologico } from '../../presentacion/controladores/controlador-fenologico';
import { ControladorProblemasSanitarios } from '../../presentacion/controladores/controlador-problemas-sanitarios';
import { ControladorObservaciones } from '../../presentacion/controladores/controlador-observaciones';
import { IniciarHistorialFenologicoCasoDeUso } from '../../aplicacion/comandos/iniciar-historial-fenologico.caso-de-uso';
import { RegistrarTransicionFenologicaCasoDeUso } from '../../aplicacion/comandos/registrar-transicion-fenologica.caso-de-uso';
import { CorregirHistorialFenologicoCasoDeUso } from '../../aplicacion/comandos/corregir-historial-fenologico.caso-de-uso';
import { ConsultarEvolucionFenologicaCasoDeUso } from '../../aplicacion/consultas/consultar-evolucion-fenologica.caso-de-uso';
import { CrearProblemaSanitarioCasoDeUso } from '../../aplicacion/comandos/crear-problema-sanitario.caso-de-uso';
import { ModificarProblemaSanitarioCasoDeUso } from '../../aplicacion/comandos/modificar-problema-sanitario.caso-de-uso';
import { InactivarProblemaSanitarioCasoDeUso } from '../../aplicacion/comandos/inactivar-problema-sanitario.caso-de-uso';
import { ListarProblemasSanitariosCasoDeUso } from '../../aplicacion/consultas/listar-problemas-sanitarios.caso-de-uso';
import { ConsultarProblemaSanitarioCasoDeUso } from '../../aplicacion/consultas/consultar-problema-sanitario.caso-de-uso';
import { RegistrarDetalleSanitarioCasoDeUso } from '../../aplicacion/comandos/registrar-detalle-sanitario.caso-de-uso';
import { VincularSeguimientoSanitarioCasoDeUso } from '../../aplicacion/comandos/vincular-seguimiento-sanitario.caso-de-uso';
import { ListarSeguimientosSanitariosCasoDeUso } from '../../aplicacion/consultas/listar-seguimientos-sanitarios.caso-de-uso';
import { GenerarOrdenLaborDesdeObservacionCasoDeUso } from '../../aplicacion/comandos/generar-orden-labor.caso-de-uso';
import { ResolverObservacionCasoDeUso } from '../../aplicacion/comandos/resolver-observacion.caso-de-uso';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { EvaluacionFenologica, SeveridadSanitaria, NivelCertezaSanitaria, EvolucionSanitaria } from '../../dominio';

describe('Controladores HTTP PLAN-OBS-0002 (Fenología, Sanidad y Órdenes)', () => {
    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-0002',
        actorId: '019349c8-0000-7000-8000-000000000010',
        empresaId: '019349c8-0000-7000-8000-000000000001',
        roles: ['ADMINISTRADOR'],
        permisos: [
            'OBS-UC-002',
            'OBS-UC-003',
            'OBS-UC-004',
            'OBS-UC-005',
            'OBS-UC-006',
            'OBS-UC-007',
            'OBS-UC-009',
            'OBS-UC-012',
            'OBS-UC-013',
        ],
    };

    const mockResponse = () => {
        const res: Partial<Response> = {};
        res.setHeader = jest.fn().mockReturnValue(res);
        return res as Response;
    };

    describe('ControladorFenologico', () => {
        let controller: ControladorFenologico;
        let iniciarCasoUso: jest.Mocked<IniciarHistorialFenologicoCasoDeUso>;
        let transicionCasoUso: jest.Mocked<RegistrarTransicionFenologicaCasoDeUso>;
        let corregirCasoUso: jest.Mocked<CorregirHistorialFenologicoCasoDeUso>;
        let evolucionCasoUso: jest.Mocked<ConsultarEvolucionFenologicaCasoDeUso>;

        beforeEach(() => {
            iniciarCasoUso = { ejecutar: jest.fn() } as any;
            transicionCasoUso = { ejecutar: jest.fn() } as any;
            corregirCasoUso = { ejecutar: jest.fn() } as any;
            evolucionCasoUso = { ejecutar: jest.fn() } as any;

            controller = new ControladorFenologico(iniciarCasoUso, transicionCasoUso, corregirCasoUso, evolucionCasoUso);
        });

        it('debe consultar la evolución fenológica', async () => {
            evolucionCasoUso.ejecutar.mockResolvedValue({
                implantacionId: 'imp-1',
                periodoVigente: null,
                estadosHistoricos: [],
            });

            const res = await controller.consultarEvolucion('imp-1', contexto);
            expect(res.implantacionId).toBe('imp-1');
            expect(evolucionCasoUso.ejecutar).toHaveBeenCalledWith('imp-1', contexto);
        });

        it('debe iniciar historial fenológico y asignar ETag', async () => {
            const resMock = mockResponse();
            iniciarCasoUso.ejecutar.mockResolvedValue({
                id: 'per-1',
                empresaId: contexto.empresaId!,
                implantacionId: 'imp-1',
                estadoFenologicoId: 'ef-1',
                fechaInicio: new Date('2026-11-01'),
                fechaFin: null,
                nota: 'Inicio',
                evaluacion: EvaluacionFenologica.BUENA,
                esVigente: true,
                version: 1,
                creadoEn: new Date('2026-11-01T00:00:00.000Z'),
                actualizadoEn: new Date('2026-11-01T00:00:00.000Z'),
            });

            const resultado = await controller.iniciar(
                'imp-1',
                {
                    estadoFenologicoId: 'ef-1',
                    fechaInicio: '2026-11-01',
                    nota: 'Inicio',
                    evaluacion: EvaluacionFenologica.BUENA,
                },
                contexto,
                resMock,
            );

            expect(resultado.id).toBe('per-1');
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"1"');
        });

        it('debe registrar transición fenológica y asignar ETag', async () => {
            const resMock = mockResponse();
            transicionCasoUso.ejecutar.mockResolvedValue({
                id: 'per-2',
                empresaId: contexto.empresaId!,
                implantacionId: 'imp-1',
                estadoFenologicoId: 'ef-2',
                fechaInicio: new Date('2026-11-15'),
                fechaFin: null,
                nota: 'Transición',
                evaluacion: null,
                esVigente: true,
                version: 1,
                creadoEn: new Date('2026-11-15T00:00:00.000Z'),
                actualizadoEn: new Date('2026-11-15T00:00:00.000Z'),
            });

            const resultado = await controller.transicion(
                'imp-1',
                {
                    nuevoEstadoFenologicoId: 'ef-2',
                    fechaTransicion: '2026-11-15',
                    nota: 'Transición',
                },
                contexto,
                resMock,
            );

            expect(resultado.id).toBe('per-2');
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"1"');
        });

        it('debe corregir historial fenológico respetando If-Match', async () => {
            const resMock = mockResponse();
            corregirCasoUso.ejecutar.mockResolvedValue({
                id: 'per-1',
                empresaId: contexto.empresaId!,
                implantacionId: 'imp-1',
                estadoFenologicoId: 'ef-1',
                fechaInicio: new Date('2026-11-02'),
                fechaFin: null,
                nota: 'Corregido',
                evaluacion: null,
                esVigente: true,
                version: 2,
                creadoEn: new Date('2026-11-01T00:00:00.000Z'),
                actualizadoEn: new Date('2026-11-02T00:00:00.000Z'),
            });

            const resultado = await controller.corregir(
                'imp-1',
                'per-1',
                {
                    motivo: 'Ajuste de fecha de siembra',
                    fechaInicio: '2026-11-02',
                },
                1,
                contexto,
                resMock,
            );

            expect(resultado.version).toBe(2);
            expect(corregirCasoUso.ejecutar).toHaveBeenCalledWith(
                expect.objectContaining({
                    periodoId: 'per-1',
                    versionEsperada: 1,
                }),
                contexto,
            );
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"2"');
        });
    });

    describe('ControladorProblemasSanitarios', () => {
        let controller: ControladorProblemasSanitarios;
        let crearCasoUso: jest.Mocked<CrearProblemaSanitarioCasoDeUso>;
        let modificarCasoUso: jest.Mocked<ModificarProblemaSanitarioCasoDeUso>;
        let inactivarCasoUso: jest.Mocked<InactivarProblemaSanitarioCasoDeUso>;
        let listarCasoUso: jest.Mocked<ListarProblemasSanitariosCasoDeUso>;
        let consultarCasoUso: jest.Mocked<ConsultarProblemaSanitarioCasoDeUso>;

        beforeEach(() => {
            crearCasoUso = { ejecutar: jest.fn() } as any;
            modificarCasoUso = { ejecutar: jest.fn() } as any;
            inactivarCasoUso = { ejecutar: jest.fn() } as any;
            listarCasoUso = { ejecutar: jest.fn() } as any;
            consultarCasoUso = { ejecutar: jest.fn() } as any;

            controller = new ControladorProblemasSanitarios(
                crearCasoUso,
                modificarCasoUso,
                inactivarCasoUso,
                listarCasoUso,
                consultarCasoUso,
            );
        });

        it('debe listar problemas sanitarios', async () => {
            listarCasoUso.ejecutar.mockResolvedValue({
                elementos: [],
                total: 0,
                limite: 10,
                desplazamiento: 0,
            });

            const res = await controller.listar({ limite: 10, desplazamiento: 0 }, contexto);
            expect(res.total).toBe(0);
            expect(listarCasoUso.ejecutar).toHaveBeenCalled();
        });

        it('debe crear un problema sanitario', async () => {
            crearCasoUso.ejecutar.mockResolvedValue({
                id: 'prob-1',
                empresaId: contexto.empresaId!,
                nombre: 'Roya',
                descripcion: 'Hongo foliar',
                cultivoIds: ['cul-1'],
                estado: 'ACTIVO',
                creadoEn: new Date('2026-11-25T00:00:00.000Z'),
                actualizadoEn: new Date('2026-11-25T00:00:00.000Z'),
            });

            const res = await controller.crear({ nombre: 'Roya', descripcion: 'Hongo foliar', cultivoIds: ['cul-1'] }, contexto);
            expect(res.id).toBe('prob-1');
        });

        it('debe inactivar un problema sanitario', async () => {
            inactivarCasoUso.ejecutar.mockResolvedValue({
                id: 'prob-1',
                empresaId: contexto.empresaId!,
                nombre: 'Roya',
                descripcion: 'Hongo foliar',
                cultivoIds: ['cul-1'],
                estado: 'INACTIVO',
                creadoEn: new Date('2026-11-25T00:00:00.000Z'),
                actualizadoEn: new Date('2026-11-25T01:00:00.000Z'),
            });

            const res = await controller.inactivar('prob-1', contexto);
            expect(res.estado).toBe('INACTIVO');
        });
    });

    describe('ControladorObservaciones (Sanidad y Órdenes)', () => {
        let controller: ControladorObservaciones;
        let registrarObsCasoDeUso: any;
        let adjuntarEvidenciaCasoDeUso: any;
        let corregirObsCasoDeUso: any;
        let anularObsCasoDeUso: any;
        let listarObsCasoDeUso: any;
        let consultarObsCasoDeUso: any;
        let registrarDetalleSanitarioCasoDeUso: jest.Mocked<RegistrarDetalleSanitarioCasoDeUso>;
        let vincularSeguimientoSanitarioCasoDeUso: jest.Mocked<VincularSeguimientoSanitarioCasoDeUso>;
        let listarSeguimientosSanitariosCasoDeUso: jest.Mocked<ListarSeguimientosSanitariosCasoDeUso>;
        let generarOrdenLaborCasoDeUso: jest.Mocked<GenerarOrdenLaborDesdeObservacionCasoDeUso>;
        let resolverObsCasoDeUso: jest.Mocked<ResolverObservacionCasoDeUso>;

        beforeEach(() => {
            registrarObsCasoDeUso = { ejecutar: jest.fn() };
            adjuntarEvidenciaCasoDeUso = { ejecutar: jest.fn() };
            corregirObsCasoDeUso = { ejecutar: jest.fn() };
            anularObsCasoDeUso = { ejecutar: jest.fn() };
            listarObsCasoDeUso = { ejecutar: jest.fn() };
            consultarObsCasoDeUso = { ejecutar: jest.fn() };
            registrarDetalleSanitarioCasoDeUso = { ejecutar: jest.fn() } as any;
            vincularSeguimientoSanitarioCasoDeUso = { ejecutar: jest.fn() } as any;
            listarSeguimientosSanitariosCasoDeUso = { ejecutar: jest.fn() } as any;
            generarOrdenLaborCasoDeUso = { ejecutar: jest.fn() } as any;
            resolverObsCasoDeUso = { ejecutar: jest.fn() } as any;

            controller = new ControladorObservaciones(
                registrarObsCasoDeUso,
                adjuntarEvidenciaCasoDeUso,
                corregirObsCasoDeUso,
                anularObsCasoDeUso,
                listarObsCasoDeUso,
                consultarObsCasoDeUso,
                registrarDetalleSanitarioCasoDeUso,
                vincularSeguimientoSanitarioCasoDeUso,
                listarSeguimientosSanitariosCasoDeUso,
                generarOrdenLaborCasoDeUso,
                resolverObsCasoDeUso,
            );
        });

        it('debe registrar detalle sanitario y setear ETag', async () => {
            const resMock = mockResponse();
            registrarDetalleSanitarioCasoDeUso.ejecutar.mockResolvedValue({
                id: 'obs-1',
                version: 2,
            } as any);

            const resultado = await controller.registrarDetalleSanitario(
                'obs-1',
                {
                    sintomas: 'Manchas foliares',
                    nivelCerteza: NivelCertezaSanitaria.CAUSA_CONFIRMADA,
                    severidad: SeveridadSanitaria.MODERADA,
                },
                contexto,
                resMock,
            );

            expect(resultado.id).toBe('obs-1');
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"2"');
        });

        it('debe vincular seguimiento sanitario', async () => {
            vincularSeguimientoSanitarioCasoDeUso.ejecutar.mockResolvedValue({
                id: 'seg-1',
                evaluacion: 'Mejoría tras aplicación',
                evolucion: EvolucionSanitaria.FAVORABLE,
                creadoEn: new Date('2026-11-25T10:00:00.000Z'),
                registradoPorId: contexto.actorId,
                archivos: [],
            });

            const res = await controller.vincularSeguimientoSanitario(
                'obs-1',
                {
                    evaluacion: 'Mejoría tras aplicación',
                    evolucion: EvolucionSanitaria.FAVORABLE,
                },
                contexto,
            );

            expect(res.id).toBe('seg-1');
        });

        it('debe generar orden de labor desde observación', async () => {
            generarOrdenLaborCasoDeUso.ejecutar.mockResolvedValue({
                ordenId: 'ord-123',
                descripcion: 'Fumigación dirigida',
                observacionId: 'obs-1',
                mensaje: 'Orden de labor creada exitosamente',
            });

            const res = await controller.generarOrdenLabor(
                'obs-1',
                {
                    tipoLaborId: 'tip-lab-1',
                    descripcion: 'Fumigación dirigida',
                },
                contexto,
            );

            expect(res.ordenId).toBe('ord-123');
        });

        it('debe resolver la observación y actualizar ETag', async () => {
            const resMock = mockResponse();
            resolverObsCasoDeUso.ejecutar.mockResolvedValue({
                id: 'obs-1',
                estado: 'RESUELTA',
                version: 3,
            } as any);

            const res = await controller.resolver(
                'obs-1',
                { motivo: 'Labor de control ejecutada satisfactoriamente' },
                2,
                contexto,
                resMock,
            );

            expect(res.id).toBe('obs-1');
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"3"');
            expect(resolverObsCasoDeUso.ejecutar).toHaveBeenCalledWith(
                {
                    observacionId: 'obs-1',
                    motivo: 'Labor de control ejecutada satisfactoriamente',
                    versionEsperada: 2,
                },
                contexto,
            );
        });
    });
});
