/* eslint-disable @typescript-eslint/unbound-method */
import type { Response } from 'express';
import { ContextoSolicitud, ResultadoPaginado } from '../../../../comun/aplicacion';
import {
    CrearCuadrillaCasoDeUso,
    ModificarCuadrillaCasoDeUso,
    InactivarCuadrillaCasoDeUso,
    ReactivarCuadrillaCasoDeUso,
    IncorporarIntegranteCuadrillaCasoDeUso,
    RetirarIntegranteCuadrillaCasoDeUso,
    DesignarLiderCuadrillaCasoDeUso,
    RetirarLiderCuadrillaCasoDeUso,
    ReasignarResponsableCuadrillaCasoDeUso,
} from '../../aplicacion/comandos';
import {
    ListarCuadrillasCasoDeUso,
    ConsultarCuadrillaCasoDeUso,
    ConsultarComposicionCuadrillaCasoDeUso,
} from '../../aplicacion/consultas';
import type { CuadrillaResumenLectura } from '../../aplicacion/modelos-lectura';
import { ControladorCuadrillas } from '../../presentacion/controladores/controlador-cuadrillas';

describe('T13 — Presentación: ControladorCuadrillas HTTP', () => {
    let controlador: ControladorCuadrillas;

    let crearCuadrilla: jest.Mocked<CrearCuadrillaCasoDeUso>;
    let modificarCuadrilla: jest.Mocked<ModificarCuadrillaCasoDeUso>;
    let inactivarCuadrilla: jest.Mocked<InactivarCuadrillaCasoDeUso>;
    let reactivarCuadrilla: jest.Mocked<ReactivarCuadrillaCasoDeUso>;
    let incorporarIntegrante: jest.Mocked<IncorporarIntegranteCuadrillaCasoDeUso>;
    let retirarIntegrante: jest.Mocked<RetirarIntegranteCuadrillaCasoDeUso>;
    let designarLider: jest.Mocked<DesignarLiderCuadrillaCasoDeUso>;
    let retirarLider: jest.Mocked<RetirarLiderCuadrillaCasoDeUso>;
    let reasignarResponsable: jest.Mocked<ReasignarResponsableCuadrillaCasoDeUso>;
    let listarCuadrillas: jest.Mocked<ListarCuadrillasCasoDeUso>;
    let consultarCuadrilla: jest.Mocked<ConsultarCuadrillaCasoDeUso>;
    let consultarComposicion: jest.Mocked<ConsultarComposicionCuadrillaCasoDeUso>;

    let mockResponse: Partial<Response>;

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-1',
        empleadoId: 'emp-1',
        empresaId: '018f2d5c-9c76-7889-b88d-71b34fa365ba',
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-004', 'PER-UC-005', 'PER-UC-007'],
    };

    const mockResumen: CuadrillaResumenLectura = {
        id: '018f2d5c-9c76-7889-b88d-71b34fa36501',
        empresaId: '018f2d5c-9c76-7889-b88d-71b34fa365ba',
        codigo: 'A01',
        nombre: 'Cuadrilla Los Pinos',
        estado: 'ACTIVA',
        creadorEmpleadoId: 'emp-1',
        capatazResponsableId: 'emp-1',
        cantidadIntegrantesActivos: 0,
        version: 1,
        creadoEn: '2025-01-01T08:00:00Z',
        actualizadoEn: '2025-01-01T08:00:00Z',
    };

    beforeEach(() => {
        crearCuadrilla = {
            ejecutar: jest.fn().mockResolvedValue(mockResumen),
        } as unknown as jest.Mocked<CrearCuadrillaCasoDeUso>;
        modificarCuadrilla = {
            ejecutar: jest.fn().mockResolvedValue({ ...mockResumen, version: 2 }),
        } as unknown as jest.Mocked<ModificarCuadrillaCasoDeUso>;
        inactivarCuadrilla = {
            ejecutar: jest.fn().mockResolvedValue({ ...mockResumen, estado: 'INACTIVA', version: 2 }),
        } as unknown as jest.Mocked<InactivarCuadrillaCasoDeUso>;
        reactivarCuadrilla = {
            ejecutar: jest.fn().mockResolvedValue({ ...mockResumen, version: 3 }),
        } as unknown as jest.Mocked<ReactivarCuadrillaCasoDeUso>;
        incorporarIntegrante = {
            ejecutar: jest.fn().mockResolvedValue({ ...mockResumen, cantidadIntegrantesActivos: 1, version: 2 }),
        } as unknown as jest.Mocked<IncorporarIntegranteCuadrillaCasoDeUso>;
        retirarIntegrante = {
            ejecutar: jest.fn().mockResolvedValue({ ...mockResumen, cantidadIntegrantesActivos: 0, version: 3 }),
        } as unknown as jest.Mocked<RetirarIntegranteCuadrillaCasoDeUso>;
        designarLider = {
            ejecutar: jest.fn().mockResolvedValue({ ...mockResumen, liderActualId: 'emp-2', version: 2 }),
        } as unknown as jest.Mocked<DesignarLiderCuadrillaCasoDeUso>;
        retirarLider = {
            ejecutar: jest.fn().mockResolvedValue({ ...mockResumen, liderActualId: undefined, version: 3 }),
        } as unknown as jest.Mocked<RetirarLiderCuadrillaCasoDeUso>;
        reasignarResponsable = {
            ejecutar: jest.fn().mockResolvedValue({ ...mockResumen, capatazResponsableId: 'emp-nuevo', version: 2 }),
        } as unknown as jest.Mocked<ReasignarResponsableCuadrillaCasoDeUso>;

        listarCuadrillas = {
            ejecutar: jest
                .fn()
                .mockResolvedValue(new ResultadoPaginado([mockResumen], { limite: 25, desplazamiento: 0, total: 1 })),
        } as unknown as jest.Mocked<ListarCuadrillasCasoDeUso>;

        consultarCuadrilla = {
            ejecutar: jest.fn().mockResolvedValue({ ...mockResumen, integrantes: [], responsabilidades: [] }),
        } as unknown as jest.Mocked<ConsultarCuadrillaCasoDeUso>;

        consultarComposicion = {
            ejecutar: jest.fn().mockResolvedValue({
                cuadrillaId: mockResumen.id,
                codigo: mockResumen.codigo,
                nombre: mockResumen.nombre,
                capatazResponsableId: mockResumen.capatazResponsableId,
                integrantes: [],
            }),
        } as unknown as jest.Mocked<ConsultarComposicionCuadrillaCasoDeUso>;

        mockResponse = {
            setHeader: jest.fn(),
        };

        controlador = new ControladorCuadrillas(
            crearCuadrilla,
            modificarCuadrilla,
            inactivarCuadrilla,
            reactivarCuadrilla,
            incorporarIntegrante,
            retirarIntegrante,
            designarLider,
            retirarLider,
            reasignarResponsable,
            listarCuadrillas,
            consultarCuadrilla,
            consultarComposicion,
        );
    });

    it('POST /cuadrillas debe crear cuadrilla y setear ETag', async () => {
        const resultado = await controlador.crear(
            { nombre: 'Cuadrilla Los Pinos' },
            contexto,
            mockResponse as Response,
            'idemp-key',
        );

        expect(resultado.codigo).toBe('A01');
        expect(crearCuadrilla.ejecutar).toHaveBeenCalledWith(
            { nombre: 'Cuadrilla Los Pinos', claveIdempotencia: 'idemp-key' },
            contexto,
        );
        expect(mockResponse.setHeader).toHaveBeenCalledWith('ETag', 'W/"1"');
    });

    it('GET /cuadrillas debe listar con paginación', async () => {
        const res = await controlador.listar({ limite: 10 }, contexto);
        expect(res.datos).toHaveLength(1);
        expect(listarCuadrillas.ejecutar).toHaveBeenCalledWith({ limite: 10 }, contexto);
    });

    it('GET /cuadrillas/:id debe devolver detalle y setear ETag', async () => {
        const detalle = await controlador.consultar(mockResumen.id, contexto, mockResponse as Response);
        expect(detalle.id).toBe(mockResumen.id);
        expect(mockResponse.setHeader).toHaveBeenCalledWith('ETag', 'W/"1"');
    });

    it('PATCH /cuadrillas/:id debe pasar If-Match al caso de uso y setear nuevo ETag', async () => {
        const mod = await controlador.modificar(
            mockResumen.id,
            { nombre: 'Cuadrilla Renovada' },
            contexto,
            mockResponse as Response,
            1,
        );

        expect(mod.version).toBe(2);
        expect(modificarCuadrilla.ejecutar).toHaveBeenCalledWith(
            { id: mockResumen.id, nombre: 'Cuadrilla Renovada', versionEsperada: 1 },
            contexto,
        );
        expect(mockResponse.setHeader).toHaveBeenCalledWith('ETag', 'W/"2"');
    });

    it('POST /cuadrillas/:id/responsable debe reasignar responsable capataz', async () => {
        const res = await controlador.reasignarResponsable(
            mockResumen.id,
            { nuevoCapatazEmpleadoId: 'emp-nuevo' },
            contexto,
            mockResponse as Response,
        );

        expect(res.capatazResponsableId).toBe('emp-nuevo');
        expect(reasignarResponsable.ejecutar).toHaveBeenCalledWith(
            {
                cuadrillaId: mockResumen.id,
                nuevoCapatazEmpleadoId: 'emp-nuevo',
                motivo: undefined,
                versionEsperada: undefined,
            },
            contexto,
        );
        expect(mockResponse.setHeader).toHaveBeenCalledWith('ETag', 'W/"2"');
    });
});
