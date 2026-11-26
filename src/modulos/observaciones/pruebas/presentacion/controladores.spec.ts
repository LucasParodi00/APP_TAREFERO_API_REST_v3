import { Response } from 'express';
import { ControladorTiposObservacion } from '../../presentacion/controladores/controlador-tipos-observacion';
import { ControladorObservaciones } from '../../presentacion/controladores/controlador-observaciones';
import { CrearTipoObservacionCasoDeUso } from '../../aplicacion/comandos/crear-tipo-observacion.caso-de-uso';
import { ModificarTipoObservacionCasoDeUso } from '../../aplicacion/comandos/modificar-tipo-observacion.caso-de-uso';
import { InactivarTipoObservacionCasoDeUso } from '../../aplicacion/comandos/inactivar-tipo-observacion.caso-de-uso';
import { ListarTiposObservacionCasoDeUso } from '../../aplicacion/consultas/listar-tipos-observacion.caso-de-uso';
import { ConsultarTipoObservacionCasoDeUso } from '../../aplicacion/consultas/consultar-tipo-observacion.caso-de-uso';
import { RegistrarObservacionCasoDeUso } from '../../aplicacion/comandos/registrar-observacion.caso-de-uso';
import { AdjuntarEvidenciaCasoDeUso } from '../../aplicacion/comandos/adjuntar-evidencia.caso-de-uso';
import { CorregirObservacionCasoDeUso } from '../../aplicacion/comandos/corregir-observacion.caso-de-uso';
import { AnularObservacionCasoDeUso } from '../../aplicacion/comandos/anular-observacion.caso-de-uso';
import { ListarObservacionesCasoDeUso } from '../../aplicacion/consultas/listar-observaciones.caso-de-uso';
import { ConsultarObservacionCasoDeUso } from '../../aplicacion/consultas/consultar-observacion.caso-de-uso';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { UrgenciaObservacion } from '../../dominio';

describe('Controladores HTTP de Observaciones (T10 - OBS-UC-001 a OBS-UC-011)', () => {
    const ahora = new Date('2026-11-20T10:00:00Z');
    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: '019349c8-0000-7000-8000-000000000010',
        empresaId: '019349c8-0000-7000-8000-000000000001',
        roles: ['ADMINISTRADOR'],
        permisos: ['OBS-UC-001', 'OBS-UC-006', 'OBS-UC-008', 'OBS-UC-010', 'OBS-UC-011'],
    };

    const mockResponse = () => {
        const res: Partial<Response> = {};
        res.setHeader = jest.fn().mockReturnValue(res);
        return res as Response;
    };

    describe('ControladorTiposObservacion', () => {
        let controller: ControladorTiposObservacion;
        let crearCasoDeUso: jest.Mocked<CrearTipoObservacionCasoDeUso>;
        let modificarCasoDeUso: jest.Mocked<ModificarTipoObservacionCasoDeUso>;
        let inactivarCasoDeUso: jest.Mocked<InactivarTipoObservacionCasoDeUso>;
        let listarCasoDeUso: jest.Mocked<ListarTiposObservacionCasoDeUso>;
        let consultarCasoDeUso: jest.Mocked<ConsultarTipoObservacionCasoDeUso>;

        beforeEach(() => {
            crearCasoDeUso = { ejecutar: jest.fn() } as any;
            modificarCasoDeUso = { ejecutar: jest.fn() } as any;
            inactivarCasoDeUso = { ejecutar: jest.fn() } as any;
            listarCasoDeUso = { ejecutar: jest.fn() } as any;
            consultarCasoDeUso = { ejecutar: jest.fn() } as any;

            controller = new ControladorTiposObservacion(
                crearCasoDeUso,
                modificarCasoDeUso,
                inactivarCasoDeUso,
                listarCasoDeUso,
                consultarCasoDeUso,
            );
        });

        it('POST /tipos-observacion debe invocar crearTipoCasoDeUso', async () => {
            crearCasoDeUso.ejecutar.mockResolvedValue({
                id: 'tipo-1',
                empresaId: 'emp-1',
                nombre: 'Plaga',
                descripcion: null,
                clasificacion: 'GENERAL',
                estado: 'ACTIVO',
                creadoEn: ahora,
                actualizadoEn: ahora,
            });

            const res = await controller.crear({ nombre: 'Plaga' }, contexto);
            expect(res.id).toBe('tipo-1');
            expect(crearCasoDeUso.ejecutar).toHaveBeenCalled();
        });

        it('GET /tipos-observacion/:id debe invocar consultarTipoCasoDeUso', async () => {
            consultarCasoDeUso.ejecutar.mockResolvedValue({
                id: 'tipo-1',
                empresaId: 'emp-1',
                nombre: 'Plaga',
                descripcion: null,
                clasificacion: 'GENERAL',
                estado: 'ACTIVO',
                creadoEn: ahora,
                actualizadoEn: ahora,
            });

            const res = await controller.consultar('tipo-1', contexto);
            expect(res.id).toBe('tipo-1');
            expect(consultarCasoDeUso.ejecutar).toHaveBeenCalledWith({ id: 'tipo-1' }, contexto);
        });
    });

    describe('ControladorObservaciones', () => {
        let controller: ControladorObservaciones;
        let registrarObsCasoDeUso: jest.Mocked<RegistrarObservacionCasoDeUso>;
        let adjuntarEvidenciaCasoDeUso: jest.Mocked<AdjuntarEvidenciaCasoDeUso>;
        let corregirObsCasoDeUso: jest.Mocked<CorregirObservacionCasoDeUso>;
        let anularObsCasoDeUso: jest.Mocked<AnularObservacionCasoDeUso>;
        let listarObsCasoDeUso: jest.Mocked<ListarObservacionesCasoDeUso>;
        let consultarObsCasoDeUso: jest.Mocked<ConsultarObservacionCasoDeUso>;

        beforeEach(() => {
            registrarObsCasoDeUso = { ejecutar: jest.fn() } as any;
            adjuntarEvidenciaCasoDeUso = { ejecutar: jest.fn() } as any;
            corregirObsCasoDeUso = { ejecutar: jest.fn() } as any;
            anularObsCasoDeUso = { ejecutar: jest.fn() } as any;
            listarObsCasoDeUso = { ejecutar: jest.fn() } as any;
            consultarObsCasoDeUso = { ejecutar: jest.fn() } as any;

            controller = new ControladorObservaciones(
                registrarObsCasoDeUso,
                adjuntarEvidenciaCasoDeUso,
                corregirObsCasoDeUso,
                anularObsCasoDeUso,
                listarObsCasoDeUso,
                consultarObsCasoDeUso,
                {} as any,
                {} as any,
                {} as any,
                {} as any,
                {} as any,
            );
        });

        it('POST /observaciones debe registrar y emitir encabezado ETag', async () => {
            const resMock = mockResponse();
            registrarObsCasoDeUso.ejecutar.mockResolvedValue({
                id: 'obs-1',
                empresaId: 'emp-1',
                tipoObservacionId: 'tipo-1',
                tipoObservacionNombre: 'Plaga',
                nota: 'Nota',
                urgencia: 'ALTA',
                estado: 'REGISTRADA',
                momentoObservado: ahora,
                registradoPorCuentaId: 'cuenta-1',
                empleadoObservadorId: null,
                chacraId: null,
                loteId: null,
                implantacionId: null,
                puntoGeografico: null,
                descripcionUbicacion: 'Lote 1',
                periodoFenologicoId: null,
                version: 1,
                creadoEn: ahora,
                actualizadoEn: ahora,
                evidencias: [],
                historialVersiones: [],
            });

            const resultado = await controller.registrar(
                {
                    tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                    nota: 'Nota',
                    urgencia: UrgenciaObservacion.ALTA,
                    momentoObservado: ahora.toISOString(),
                },
                contexto,
                resMock,
            );

            expect(resultado.id).toBe('obs-1');
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"1"');
        });

        it('PATCH /observaciones/:id debe enviar versión If-Match y emitir nuevo ETag', async () => {
            const resMock = mockResponse();
            corregirObsCasoDeUso.ejecutar.mockResolvedValue({
                id: 'obs-1',
                empresaId: 'emp-1',
                tipoObservacionId: 'tipo-1',
                tipoObservacionNombre: 'Plaga',
                nota: 'Nota corregida',
                urgencia: 'ALTA',
                estado: 'REGISTRADA',
                momentoObservado: ahora,
                registradoPorCuentaId: 'cuenta-1',
                empleadoObservadorId: null,
                chacraId: null,
                loteId: null,
                implantacionId: null,
                puntoGeografico: null,
                descripcionUbicacion: 'Lote 1',
                periodoFenologicoId: null,
                version: 2,
                creadoEn: ahora,
                actualizadoEn: ahora,
                evidencias: [],
                historialVersiones: [],
            });

            const resultado = await controller.corregir(
                'obs-1',
                { motivo: 'Corrección de error tipográfico' },
                1,
                contexto,
                resMock,
            );

            expect(resultado.version).toBe(2);
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"2"');
            expect(corregirObsCasoDeUso.ejecutar).toHaveBeenCalledWith(
                expect.objectContaining({ id: 'obs-1', ifMatchVersion: 1 }),
                contexto,
            );
        });

        it('POST /observaciones/:id/anular debe anular y emitir nuevo ETag', async () => {
            const resMock = mockResponse();
            anularObsCasoDeUso.ejecutar.mockResolvedValue({
                id: 'obs-1',
                empresaId: 'emp-1',
                tipoObservacionId: 'tipo-1',
                tipoObservacionNombre: 'Plaga',
                nota: 'Nota',
                urgencia: 'ALTA',
                estado: 'ANULADA',
                momentoObservado: ahora,
                registradoPorCuentaId: 'cuenta-1',
                empleadoObservadorId: null,
                chacraId: null,
                loteId: null,
                implantacionId: null,
                puntoGeografico: null,
                descripcionUbicacion: 'Lote 1',
                periodoFenologicoId: null,
                version: 2,
                creadoEn: ahora,
                actualizadoEn: ahora,
                evidencias: [],
                historialVersiones: [],
            });

            const resultado = await controller.anular('obs-1', { motivo: 'Anulación de prueba' }, 1, contexto, resMock);

            expect(resultado.estado).toBe('ANULADA');
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"2"');
        });
    });
});
