import { HechosProductivosControlador } from '../../presentacion/controladores/hechos-productivos.controlador';
import { EstadoConfirmacionHecho } from '../../dominio/enumeraciones/estado-confirmacion-hecho.enum';
import { ContextoSolicitud } from '../../../../comun/aplicacion';

describe('T08 - Presentación Cosechas: HechosProductivosControlador', () => {
    let controlador: HechosProductivosControlador;
    let mockRegistrar: any;
    let mockConfirmar: any;
    let mockCorregir: any;
    let mockAnular: any;
    let mockConsultar: any;
    let mockProveedor: any;

    const contexto: ContextoSolicitud = {
        empresaId: '01a20d79-0001-7000-8000-000000000001',
        actorId: '01a20d79-0002-7000-8000-000000000002',
        solicitudId: '01a20d79-0003-7000-8000-000000000003',
        roles: ['Capataz'],
        permisos: ['COS-UC-001', 'COS-UC-002', 'COS-UC-003'],
    };

    beforeEach(() => {
        mockRegistrar = { ejecutar: jest.fn() };
        mockConfirmar = { ejecutar: jest.fn() };
        mockCorregir = { ejecutar: jest.fn() };
        mockAnular = { ejecutar: jest.fn() };
        mockConsultar = {
            listarPaginado: jest.fn(),
            obtenerPorId: jest.fn(),
        };
        mockProveedor = {
            obtenerHechosConfirmadosParaLiquidacion: jest.fn(),
        };

        controlador = new HechosProductivosControlador(
            mockRegistrar,
            mockConfirmar,
            mockCorregir,
            mockAnular,
            mockConsultar,
            mockProveedor,
        );
    });

    it('POST / debe invocar a RegistrarHechoProductivoCasoUso con datos correctos', async () => {
        mockRegistrar.ejecutar.mockResolvedValue({ id: 'hecho-1' });

        const res = await controlador.registrar(
            {
                origenCosechaProduccionId: 'origen-1',
                empleadoId: 'emp-1',
                cantidad: 150.5,
                unidadId: 'unidad-1',
            },
            contexto,
        );

        expect(res).toEqual({ id: 'hecho-1' });
        expect(mockRegistrar.ejecutar).toHaveBeenCalledWith({
            empresaId: contexto.empresaId,
            empleadoId: 'emp-1',
            origenCosechaProduccionId: 'origen-1',
            cantidad: 150.5,
            unidadId: 'unidad-1',
        });
    });

    it('POST /:id/confirmar debe invocar a ConfirmarHechoProductivoCasoUso', async () => {
        mockConfirmar.ejecutar.mockResolvedValue({ id: 'hecho-1', estado: EstadoConfirmacionHecho.CONFIRMADO });

        const res = await controlador.confirmar('hecho-1', contexto);

        expect(res).toEqual({ id: 'hecho-1', estado: EstadoConfirmacionHecho.CONFIRMADO });
        expect(mockConfirmar.ejecutar).toHaveBeenCalledWith({
            id: 'hecho-1',
            empresaId: contexto.empresaId,
            actorCuentaId: contexto.actorId,
        });
    });

    it('POST /:id/corregir debe invocar a CorregirHechoProductivoCasoUso', async () => {
        mockCorregir.ejecutar.mockResolvedValue({ id: 'hecho-1', cantidad: 180 });

        const res = await controlador.corregir(
            'hecho-1',
            {
                nuevaCantidad: 180,
                nuevaUnidadId: 'unidad-1',
                motivo: 'Ajuste de báscula',
            },
            contexto,
        );

        expect(res).toEqual({ id: 'hecho-1', cantidad: 180 });
        expect(mockCorregir.ejecutar).toHaveBeenCalledWith({
            id: 'hecho-1',
            empresaId: contexto.empresaId,
            nuevaCantidad: 180,
            nuevaUnidadId: 'unidad-1',
            actorCuentaId: contexto.actorId,
            motivo: 'Ajuste de báscula',
        });
    });

    it('POST /:id/anular debe invocar a AnularHechoProductivoCasoUso', async () => {
        mockAnular.ejecutar.mockResolvedValue({ id: 'hecho-1', estado: EstadoConfirmacionHecho.ANULADO });

        const res = await controlador.anular(
            'hecho-1',
            {
                motivo: 'Asignación incorrecta',
            },
            contexto,
        );

        expect(res).toEqual({ id: 'hecho-1', estado: EstadoConfirmacionHecho.ANULADO });
        expect(mockAnular.ejecutar).toHaveBeenCalledWith({
            id: 'hecho-1',
            empresaId: contexto.empresaId,
            actorCuentaId: contexto.actorId,
            motivo: 'Asignación incorrecta',
        });
    });

    it('GET /confirmados-liquidacion debe delegar al servicio proveedor sin montos de dinero', async () => {
        mockProveedor.obtenerHechosConfirmadosParaLiquidacion.mockResolvedValue([
            {
                hechoProductivoId: 'h-1',
                cantidad: 200,
            },
        ]);

        const res = await controlador.consultarHechosLiquidacion(
            {
                empleadoId: 'emp-1',
                periodo: '2026-11',
            },
            contexto,
        );

        expect(res.total).toBe(1);
        expect(res.elementos[0].hechoProductivoId).toBe('h-1');
        expect(mockProveedor.obtenerHechosConfirmadosParaLiquidacion).toHaveBeenCalledWith({
            empresaId: contexto.empresaId,
            empleadoId: 'emp-1',
            origenCosechaProduccionId: undefined,
            periodo: '2026-11',
        });
    });
});
