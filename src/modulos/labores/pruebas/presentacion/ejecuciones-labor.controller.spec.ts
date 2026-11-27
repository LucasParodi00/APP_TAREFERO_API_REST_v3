import { EjecucionesLaborController } from '../../presentacion/controladores/ejecuciones-labor.controller';
import { IniciarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/iniciar-ejecucion-labor.caso-uso';
import { RegistrarParticipacionLaborCasoUso } from '../../aplicacion/casos-uso/registrar-participacion-labor.caso-uso';
import { DeclararConsumosYEvidenciasCasoUso } from '../../aplicacion/casos-uso/declarar-consumos-y-evidencias.caso-uso';
import { CambiarEstadoOperativoEjecucionCasoUso } from '../../aplicacion/casos-uso/cambiar-estado-operativo-ejecucion.caso-uso';
import { ConsultarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/consultar-ejecucion-labor.caso-uso';
import { ListarEjecucionesLaborCasoUso } from '../../aplicacion/casos-uso/listar-ejecuciones-labor.caso-uso';
import { ConfirmarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/confirmar-ejecucion-labor.caso-uso';
import { PrepararCorreccionEjecucionCasoUso } from '../../aplicacion/casos-uso/preparar-correccion-ejecucion.caso-uso';
import { ModificarVersionEnPreparacionCasoUso } from '../../aplicacion/casos-uso/modificar-version-en-preparacion.caso-uso';
import { ConfirmarCorreccionEjecucionCasoUso } from '../../aplicacion/casos-uso/confirmar-correccion-ejecucion.caso-uso';
import { AnularEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/anular-ejecucion-labor.caso-uso';
import { EstadoEjecucionLabor } from '../../dominio/enumeraciones';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import type { Response } from 'express';

describe('T07 - EjecucionesLaborController (Presentación)', () => {
    let controller: EjecucionesLaborController;
    let iniciarMock: jest.Mocked<IniciarEjecucionLaborCasoUso>;
    let registrarPartMock: jest.Mocked<RegistrarParticipacionLaborCasoUso>;
    let declararConsumosMock: jest.Mocked<DeclararConsumosYEvidenciasCasoUso>;
    let cambiarEstadoMock: jest.Mocked<CambiarEstadoOperativoEjecucionCasoUso>;
    let consultarMock: jest.Mocked<ConsultarEjecucionLaborCasoUso>;
    let listarMock: jest.Mocked<ListarEjecucionesLaborCasoUso>;
    let confirmarMock: jest.Mocked<ConfirmarEjecucionLaborCasoUso>;
    let prepararCorreccionMock: jest.Mocked<PrepararCorreccionEjecucionCasoUso>;
    let modificarVersionMock: jest.Mocked<ModificarVersionEnPreparacionCasoUso>;
    let confirmarCorreccionMock: jest.Mocked<ConfirmarCorreccionEjecucionCasoUso>;
    let anularMock: jest.Mocked<AnularEjecucionLaborCasoUso>;

    let resMock: Response;
    let setHeaderFn: jest.Mock;

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: '018f3a2b-8c6e-7000-8000-000000000091',
        empresaId: '018f3a2b-8c6e-7000-8000-000000000001',
        roles: ['ADMINISTRADOR'],
        permisos: ['LAB-UC-005', 'LAB-UC-006', 'LAB-UC-007', 'LAB-UC-008'],
    };

    const respuestaMock = {
        id: '018f3a2b-8c6e-7000-8000-000000000010',
        empresaId: contexto.empresaId!,
        campaniaId: '018f3a2b-8c6e-7000-8000-000000000002',
        tipoLaborId: '018f3a2b-8c6e-7000-8000-000000000003',
        ordenLaborId: null,
        chacraId: null,
        loteId: null,
        implantacionId: null,
        cicloId: null,
        ubicacionOperativa: null,
        estado: EstadoEjecucionLabor.EN_CURSO,
        motivoCancelacion: null,
        versionActiva: {
            id: '018f3a2b-8c6e-7000-8000-000000000020',
            numeroVersion: 1,
            esVigente: true,
            notas: null,
            creadoEn: '2026-11-25T10:00:00.000Z',
            participaciones: [],
            consumos: [],
        },
        eventos: [],
        version: 1,
        creadoPorId: contexto.actorId,
        creadoEn: '2026-11-25T10:00:00.000Z',
        actualizadoEn: '2026-11-25T10:00:00.000Z',
    };

    beforeEach(() => {
        iniciarMock = { ejecutar: jest.fn().mockResolvedValue(respuestaMock) } as any;
        registrarPartMock = { ejecutar: jest.fn().mockResolvedValue(respuestaMock) } as any;
        declararConsumosMock = { ejecutar: jest.fn().mockResolvedValue(respuestaMock) } as any;
        cambiarEstadoMock = {
            pausar: jest.fn().mockResolvedValue({ ...respuestaMock, estado: EstadoEjecucionLabor.PAUSADA }),
            reanudar: jest.fn().mockResolvedValue(respuestaMock),
            finalizar: jest.fn().mockResolvedValue({ ...respuestaMock, estado: EstadoEjecucionLabor.FINALIZADA }),
            cancelar: jest.fn().mockResolvedValue({ ...respuestaMock, estado: EstadoEjecucionLabor.CANCELADA }),
        } as any;
        consultarMock = { ejecutar: jest.fn().mockResolvedValue(respuestaMock) } as any;
        listarMock = {
            ejecutar: jest.fn().mockResolvedValue({
                elementos: [respuestaMock],
                total: 1,
                limite: 20,
                desplazamiento: 0,
            }),
        } as any;
        confirmarMock = {
            ejecutar: jest.fn().mockResolvedValue({ ...respuestaMock, estado: EstadoEjecucionLabor.CONFIRMADA }),
        } as any;
        prepararCorreccionMock = {
            ejecutar: jest.fn().mockResolvedValue({
                ...respuestaMock,
                estado: EstadoEjecucionLabor.CONFIRMADA,
                versionEnPreparacion: { ...respuestaMock.versionActiva, numeroVersion: 2 },
            }),
        } as any;
        modificarVersionMock = {
            ejecutar: jest.fn().mockResolvedValue({
                ...respuestaMock,
                estado: EstadoEjecucionLabor.CONFIRMADA,
                versionEnPreparacion: { ...respuestaMock.versionActiva, numeroVersion: 2, notas: 'Corregido' },
            }),
        } as any;
        confirmarCorreccionMock = {
            ejecutar: jest.fn().mockResolvedValue({
                ...respuestaMock,
                estado: EstadoEjecucionLabor.CONFIRMADA,
                versionActiva: { ...respuestaMock.versionActiva, numeroVersion: 2 },
            }),
        } as any;
        anularMock = {
            ejecutar: jest.fn().mockResolvedValue({
                ...respuestaMock,
                estado: EstadoEjecucionLabor.ANULADA,
                motivoAnulacion: 'Error de prueba',
            }),
        } as any;

        setHeaderFn = jest.fn();
        resMock = { setHeader: setHeaderFn } as any;

        controller = new EjecucionesLaborController(
            iniciarMock,
            registrarPartMock,
            declararConsumosMock,
            cambiarEstadoMock,
            consultarMock,
            listarMock,
            confirmarMock,
            prepararCorreccionMock,
            modificarVersionMock,
            confirmarCorreccionMock,
            anularMock,
        );
    });

    it('POST / debe iniciar ejecución y asignar ETag', async () => {
        const res = await controller.iniciar(
            { inicioReal: '2026-11-25T08:00:00.000Z', tipoLaborId: '018f3a2b-8c6e-7000-8000-000000000003' },
            contexto,
            resMock,
        );
        expect(iniciarMock.ejecutar).toHaveBeenCalled();
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
        expect(res.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
    });

    it('GET / debe listar ejecuciones paginadas', async () => {
        const res = await controller.listar({ limite: 20 }, contexto);
        expect(listarMock.ejecutar).toHaveBeenCalled();
        expect(res.total).toBe(1);
    });

    it('GET /:id debe consultar una ejecución y asignar ETag', async () => {
        const res = await controller.consultar(respuestaMock.id, contexto, resMock);
        expect(consultarMock.ejecutar).toHaveBeenCalledWith(respuestaMock.id, contexto);
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
        expect(res.id).toBe(respuestaMock.id);
    });

    it('POST /:id/participaciones debe registrar participantes', async () => {
        const res = await controller.registrarParticipaciones(respuestaMock.id, { participaciones: [] }, contexto, resMock);
        expect(registrarPartMock.ejecutar).toHaveBeenCalled();
        expect(res.id).toBe(respuestaMock.id);
    });

    it('POST /:id/consumos debe registrar consumos', async () => {
        const res = await controller.declararConsumos(respuestaMock.id, { consumos: [] }, contexto, resMock);
        expect(declararConsumosMock.ejecutar).toHaveBeenCalled();
        expect(res.id).toBe(respuestaMock.id);
    });

    it('POST /:id/pausar debe pausar la ejecución', async () => {
        const res = await controller.pausar(respuestaMock.id, { motivo: 'Descanso' }, contexto, resMock);
        expect(cambiarEstadoMock.pausar).toHaveBeenCalled();
        expect(res.estado).toBe(EstadoEjecucionLabor.PAUSADA);
    });

    it('POST /:id/finalizar debe finalizar la ejecución', async () => {
        const res = await controller.finalizar(respuestaMock.id, { finReal: '2026-11-25T17:00:00.000Z' }, contexto, resMock);
        expect(cambiarEstadoMock.finalizar).toHaveBeenCalled();
        expect(res.estado).toBe(EstadoEjecucionLabor.FINALIZADA);
    });

    it('POST /:id/confirmar debe confirmar la ejecución y asignar ETag', async () => {
        const res = await controller.confirmar(respuestaMock.id, contexto, resMock);
        expect(confirmarMock.ejecutar).toHaveBeenCalledWith(respuestaMock.id, contexto);
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
        expect(res.estado).toBe(EstadoEjecucionLabor.CONFIRMADA);
    });

    it('POST /:id/preparar-correccion debe preparar una corrección y asignar ETag', async () => {
        const res = await controller.prepararCorreccion(
            respuestaMock.id,
            { motivo: 'Corrección de insumos declarados' },
            contexto,
            resMock,
        );
        expect(prepararCorreccionMock.ejecutar).toHaveBeenCalledWith(
            respuestaMock.id,
            { motivo: 'Corrección de insumos declarados' },
            contexto,
        );
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
        expect(res.versionEnPreparacion?.numeroVersion).toBe(2);
    });

    it('PATCH /:id/versiones-en-preparacion debe modificar la versión en preparación', async () => {
        const res = await controller.modificarVersionEnPreparacion(respuestaMock.id, { notas: 'Corregido' }, contexto, resMock);
        expect(modificarVersionMock.ejecutar).toHaveBeenCalled();
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
        expect(res.versionEnPreparacion?.notas).toBe('Corregido');
    });

    it('POST /:id/confirmar-correccion debe confirmar la corrección', async () => {
        const res = await controller.confirmarCorreccion(respuestaMock.id, contexto, resMock);
        expect(confirmarCorreccionMock.ejecutar).toHaveBeenCalledWith(respuestaMock.id, contexto);
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
        expect(res.versionActiva.numeroVersion).toBe(2);
    });

    it('POST /:id/anular debe anular la ejecución con motivo', async () => {
        const res = await controller.anular(respuestaMock.id, { motivoAnulacion: 'Error de prueba' }, contexto, resMock);
        expect(anularMock.ejecutar).toHaveBeenCalledWith(respuestaMock.id, { motivoAnulacion: 'Error de prueba' }, contexto);
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
        expect(res.estado).toBe(EstadoEjecucionLabor.ANULADA);
        expect(res.motivoAnulacion).toBe('Error de prueba');
    });
});
