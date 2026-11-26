import { EjecucionesLaborController } from '../../presentacion/controladores/ejecuciones-labor.controller';
import { IniciarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/iniciar-ejecucion-labor.caso-uso';
import { RegistrarParticipacionLaborCasoUso } from '../../aplicacion/casos-uso/registrar-participacion-labor.caso-uso';
import { DeclararConsumosYEvidenciasCasoUso } from '../../aplicacion/casos-uso/declarar-consumos-y-evidencias.caso-uso';
import { CambiarEstadoOperativoEjecucionCasoUso } from '../../aplicacion/casos-uso/cambiar-estado-operativo-ejecucion.caso-uso';
import { ConsultarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/consultar-ejecucion-labor.caso-uso';
import { ListarEjecucionesLaborCasoUso } from '../../aplicacion/casos-uso/listar-ejecuciones-labor.caso-uso';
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

        setHeaderFn = jest.fn();
        resMock = { setHeader: setHeaderFn } as any;

        controller = new EjecucionesLaborController(
            iniciarMock,
            registrarPartMock,
            declararConsumosMock,
            cambiarEstadoMock,
            consultarMock,
            listarMock,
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
});
