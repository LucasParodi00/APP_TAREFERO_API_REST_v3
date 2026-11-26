import { TiposLaborController } from '../../presentacion/controladores/tipos-labor.controller';
import { CrearTipoLaborCasoUso } from '../../aplicacion/casos-uso/crear-tipo-labor.caso-uso';
import { ModificarTipoLaborCasoUso } from '../../aplicacion/casos-uso/modificar-tipo-labor.caso-uso';
import { InactivarTipoLaborCasoUso } from '../../aplicacion/casos-uso/inactivar-tipo-labor.caso-uso';
import { ActivarTipoLaborCasoUso } from '../../aplicacion/casos-uso/activar-tipo-labor.caso-uso';
import { ObtenerTipoLaborPorIdCasoUso } from '../../aplicacion/casos-uso/obtener-tipo-labor-por-id.caso-uso';
import { ListarTiposLaborCasoUso } from '../../aplicacion/casos-uso/listar-tipos-labor.caso-uso';
import { EstadoTipoLabor, TipoContextoRequerido } from '../../dominio/enumeraciones';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import type { Response } from 'express';

describe('T07 - TiposLaborController (Presentación)', () => {
    let controller: TiposLaborController;
    let crearMock: jest.Mocked<CrearTipoLaborCasoUso>;
    let modificarMock: jest.Mocked<ModificarTipoLaborCasoUso>;
    let inactivarMock: jest.Mocked<InactivarTipoLaborCasoUso>;
    let activarMock: jest.Mocked<ActivarTipoLaborCasoUso>;
    let obtenerMock: jest.Mocked<ObtenerTipoLaborPorIdCasoUso>;
    let listarMock: jest.Mocked<ListarTiposLaborCasoUso>;

    let resMock: Response;
    let setHeaderFn: jest.Mock;

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-1',
        empresaId: '018f3a2b-8c6e-7000-8000-000000000001',
        roles: ['ADMINISTRADOR'],
        permisos: ['LAB-UC-001'],
    };

    const respuestaMock = {
        id: '018f3a2b-8c6e-7000-8000-000000000010',
        empresaId: contexto.empresaId!,
        codigo: 'PODA',
        nombre: 'Poda',
        descripcion: null,
        contextosRequeridos: [TipoContextoRequerido.LOTE],
        magnitudes: [],
        estado: EstadoTipoLabor.ACTIVO,
        version: 1,
        creadoEn: '2026-11-24T12:00:00.000Z',
        actualizadoEn: '2026-11-24T12:00:00.000Z',
    };

    beforeEach(() => {
        setHeaderFn = jest.fn();
        resMock = {
            setHeader: setHeaderFn,
        } as unknown as Response;

        crearMock = { ejecutar: jest.fn().mockResolvedValue(respuestaMock) } as unknown as jest.Mocked<CrearTipoLaborCasoUso>;
        modificarMock = {
            ejecutar: jest.fn().mockResolvedValue(respuestaMock),
        } as unknown as jest.Mocked<ModificarTipoLaborCasoUso>;
        inactivarMock = {
            ejecutar: jest.fn().mockResolvedValue({ ...respuestaMock, estado: EstadoTipoLabor.INACTIVO }),
        } as unknown as jest.Mocked<InactivarTipoLaborCasoUso>;
        activarMock = { ejecutar: jest.fn().mockResolvedValue(respuestaMock) } as unknown as jest.Mocked<ActivarTipoLaborCasoUso>;
        obtenerMock = {
            ejecutar: jest.fn().mockResolvedValue(respuestaMock),
        } as unknown as jest.Mocked<ObtenerTipoLaborPorIdCasoUso>;
        listarMock = {
            ejecutar: jest.fn().mockResolvedValue({
                elementos: [respuestaMock],
                total: 1,
                limite: 20,
                desplazamiento: 0,
            }),
        } as unknown as jest.Mocked<ListarTiposLaborCasoUso>;

        controller = new TiposLaborController(crearMock, modificarMock, inactivarMock, activarMock, obtenerMock, listarMock);
    });

    it('POST /labores/tipos-labor delega en CrearTipoLaborCasoUso y fija header ETag', async () => {
        const resultado = await controller.crear(
            {
                codigo: 'PODA',
                nombre: 'Poda',
                contextosRequeridos: [TipoContextoRequerido.LOTE],
                magnitudes: [],
            },
            contexto,
            resMock,
        );

        expect(resultado.codigo).toBe('PODA');
        expect(crearMock.ejecutar).toHaveBeenCalledTimes(1);
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
    });

    it('GET /labores/tipos-labor delega en ListarTiposLaborCasoUso', async () => {
        const resultado = await controller.listar({ limite: 10 }, contexto);
        expect(resultado.total).toBe(1);
        expect(listarMock.ejecutar).toHaveBeenCalledTimes(1);
    });

    it('GET /labores/tipos-labor/:id delega en ObtenerTipoLaborPorIdCasoUso y fija ETag', async () => {
        const resultado = await controller.obtenerPorId('id-1', contexto, resMock);
        expect(resultado.id).toBe(respuestaMock.id);
        expect(obtenerMock.ejecutar).toHaveBeenCalledWith('id-1', contexto);
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
    });

    it('PUT /labores/tipos-labor/:id delega en ModificarTipoLaborCasoUso y fija ETag', async () => {
        const resultado = await controller.modificar(
            'id-1',
            {
                nombre: 'Poda de Formación',
                contextosRequeridos: [],
                magnitudes: [],
            },
            contexto,
            resMock,
        );
        expect(resultado.id).toBe(respuestaMock.id);
        expect(modificarMock.ejecutar).toHaveBeenCalledTimes(1);
        expect(setHeaderFn).toHaveBeenCalledWith('ETag', '"1"');
    });

    it('POST /labores/tipos-labor/:id/inactivar delega en InactivarTipoLaborCasoUso', async () => {
        const resultado = await controller.inactivar('id-1', contexto, resMock);
        expect(resultado.estado).toBe(EstadoTipoLabor.INACTIVO);
        expect(inactivarMock.ejecutar).toHaveBeenCalledWith('id-1', contexto);
    });

    it('POST /labores/tipos-labor/:id/activar delega en ActivarTipoLaborCasoUso', async () => {
        const resultado = await controller.activar('id-1', contexto, resMock);
        expect(resultado.estado).toBe(EstadoTipoLabor.ACTIVO);
        expect(activarMock.ejecutar).toHaveBeenCalledWith('id-1', contexto);
    });
});
