import { OrdenesLaborController } from '../../presentacion/controladores/ordenes-labor.controller';
import { CrearOrdenLaborCasoUso } from '../../aplicacion/casos-uso/crear-orden-labor.caso-uso';
import { PlanificarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/planificar-orden-labor.caso-uso';
import { ModificarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/modificar-orden-labor.caso-uso';
import { CompletarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/completar-orden-labor.caso-uso';
import { CancelarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/cancelar-orden-labor.caso-uso';
import { ConsultarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/consultar-orden-labor.caso-uso';
import { ListarOrdenesLaborCasoUso } from '../../aplicacion/casos-uso/listar-ordenes-labor.caso-uso';
import { EstadoOrdenLabor, PrioridadOrdenLabor } from '../../dominio/enumeraciones';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import type { Response } from 'express';

describe('T08 - OrdenesLaborController (Presentación)', () => {
    let controller: OrdenesLaborController;
    let crearMock: jest.Mocked<CrearOrdenLaborCasoUso>;
    let planificarMock: jest.Mocked<PlanificarOrdenLaborCasoUso>;
    let modificarMock: jest.Mocked<ModificarOrdenLaborCasoUso>;
    let completarMock: jest.Mocked<CompletarOrdenLaborCasoUso>;
    let cancelarMock: jest.Mocked<CancelarOrdenLaborCasoUso>;
    let consultarMock: jest.Mocked<ConsultarOrdenLaborCasoUso>;
    let listarMock: jest.Mocked<ListarOrdenesLaborCasoUso>;

    let resMock: Response;
    let setHeaderFn: jest.Mock;

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: '018f3a2b-8c6e-7000-8000-000000000091',
        empresaId: '018f3a2b-8c6e-7000-8000-000000000001',
        roles: ['ADMINISTRADOR'],
        permisos: ['LAB-UC-003', 'LAB-UC-004'],
    };

    const respuestaMock = {
        id: '018f3a2b-8c6e-7000-8000-000000000010',
        empresaId: contexto.empresaId!,
        campaniaId: '018f3a2b-8c6e-7000-8000-000000000002',
        tipoLaborId: '018f3a2b-8c6e-7000-8000-000000000003',
        chacraId: null,
        loteId: null,
        implantacionId: null,
        cicloId: null,
        ubicacionOperativa: null,
        inicioPrevisto: '2026-11-25T10:00:00.000Z',
        finPrevisto: null,
        superficieEstimadaHectareas: null,
        cantidadEstimada: null,
        unidadMedidaId: null,
        notas: null,
        observacionOrigenId: null,
        prioridad: PrioridadOrdenLabor.MEDIA,
        motivoAjustePrioridad: null,
        estado: EstadoOrdenLabor.BORRADOR,
        motivoCancelacion: null,
        creadaPorCuentaId: contexto.actorId,
        asignaciones: [],
        evidencias: [],
        version: 1,
        creadoEn: '2026-11-25T10:00:00.000Z',
        actualizadoEn: '2026-11-25T10:00:00.000Z',
    };

    beforeEach(() => {
        setHeaderFn = jest.fn();
        resMock = {
            setHeader: setHeaderFn,
        } as unknown as Response;

        crearMock = { ejecutar: jest.fn().mockResolvedValue(respuestaMock) } as unknown as jest.Mocked<CrearOrdenLaborCasoUso>;
        planificarMock = {
            ejecutar: jest.fn().mockResolvedValue({ ...respuestaMock, estado: EstadoOrdenLabor.PLANIFICADA, version: 2 }),
        } as unknown as jest.Mocked<PlanificarOrdenLaborCasoUso>;
        modificarMock = {
            ejecutar: jest.fn().mockResolvedValue(respuestaMock),
        } as unknown as jest.Mocked<ModificarOrdenLaborCasoUso>;
        completarMock = {
            ejecutar: jest.fn().mockResolvedValue({ ...respuestaMock, estado: EstadoOrdenLabor.COMPLETADA, version: 3 }),
        } as unknown as jest.Mocked<CompletarOrdenLaborCasoUso>;
        cancelarMock = {
            ejecutar: jest.fn().mockResolvedValue({ ...respuestaMock, estado: EstadoOrdenLabor.CANCELADA, version: 3 }),
        } as unknown as jest.Mocked<CancelarOrdenLaborCasoUso>;
        consultarMock = {
            ejecutar: jest.fn().mockResolvedValue(respuestaMock),
        } as unknown as jest.Mocked<ConsultarOrdenLaborCasoUso>;
        listarMock = {
            ejecutar: jest.fn().mockResolvedValue({ elementos: [respuestaMock], total: 1, limite: 20, desplazamiento: 0 }),
        } as unknown as jest.Mocked<ListarOrdenesLaborCasoUso>;

        controller = new OrdenesLaborController(
            crearMock,
            planificarMock,
            modificarMock,
            completarMock,
            cancelarMock,
            consultarMock,
            listarMock,
        );
    });

    it('POST /labores/ordenes debe crear orden y fijar cabecera ETag', async () => {
        const resultado = await controller.crear(
            {
                tipoLaborId: respuestaMock.tipoLaborId,
                inicioPrevisto: '2026-11-25T10:00:00.000Z',
            },
            contexto,
            resMock,
        );

        expect(resultado.id).toBe(respuestaMock.id);
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
    });

    it('POST /labores/ordenes/:id/planificar debe planificar y fijar nuevo ETag', async () => {
        const resultado = await controller.planificar(respuestaMock.id, contexto, resMock);
        expect(resultado.estado).toBe(EstadoOrdenLabor.PLANIFICADA);
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"2"');
    });

    it('POST /labores/ordenes/:id/cancelar debe cancelar con motivo', async () => {
        const resultado = await controller.cancelar(respuestaMock.id, { motivoCancelacion: 'Por lluvia' }, contexto, resMock);
        expect(resultado.estado).toBe(EstadoOrdenLabor.CANCELADA);
        expect(cancelarMock.ejecutar).toHaveBeenCalledWith(respuestaMock.id, { motivoCancelacion: 'Por lluvia' }, contexto);
    });

    it('GET /labores/ordenes/:id debe retornar orden con ETag', async () => {
        const resultado = await controller.consultar(respuestaMock.id, contexto, resMock);
        expect(resultado.id).toBe(respuestaMock.id);
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
    });

    it('GET /labores/ordenes debe listar paginado', async () => {
        const resultado = await controller.listar({}, contexto);
        expect(resultado.elementos).toHaveLength(1);
        expect(resultado.total).toBe(1);
    });
});
