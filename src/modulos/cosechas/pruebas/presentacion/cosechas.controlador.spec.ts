import { CosechasControlador } from '../../presentacion/controladores/cosechas.controlador';
import { MomentoPesaje } from '../../dominio/enumeraciones/momento-pesaje.enum';
import { ContextoSolicitud } from '../../../../comun/aplicacion';

describe('T08 - Presentación Cosechas: CosechasControlador (COS-UC-004, COS-UC-005, COS-UC-006)', () => {
    let controlador: CosechasControlador;
    let mockRegistrar: any;
    let mockPesaje: any;
    let mockConsultar: any;
    let mockAlmacenar: any;

    const contexto: ContextoSolicitud = {
        empresaId: '01a20d79-0001-7000-8000-000000000001',
        actorId: '01a20d79-0002-7000-8000-000000000002',
        solicitudId: '01a20d79-0003-7000-8000-000000000003',
        roles: ['Capataz'],
        permisos: ['COS-UC-004', 'COS-UC-005', 'COS-UC-006'],
    };

    beforeEach(() => {
        mockRegistrar = { ejecutar: jest.fn() };
        mockPesaje = { ejecutar: jest.fn() };
        mockConsultar = {
            listarPaginado: jest.fn(),
            obtenerPorId: jest.fn(),
            listarPesajes: jest.fn(),
        };
        mockAlmacenar = { ejecutar: jest.fn() };

        controlador = new CosechasControlador(mockRegistrar, mockPesaje, mockConsultar, mockAlmacenar);
    });

    it('POST /cosechas debe delegar a RegistrarCosechaCasoUso', async () => {
        mockRegistrar.ejecutar.mockResolvedValue({ id: 'cosecha-1' });

        const dto = {
            fecha: '2026-11-25T10:00:00.000Z',
            chacraId: '01a20d79-0001-7000-8000-000000000010',
            loteId: '01a20d79-0001-7000-8000-000000000011',
            implantacionId: '01a20d79-0001-7000-8000-000000000012',
            cicloProductivoId: '01a20d79-0001-7000-8000-000000000013',
            responsableCuentaId: '01a20d79-0001-7000-8000-000000000014',
            lineas: [
                {
                    articuloId: '01a20d79-0001-7000-8000-000000000020',
                    partida: 'PART-01',
                    clasificacion: 'PRIMERA',
                    cantidadTotal: 10000,
                    unidadId: '01a20d79-0203-7748-bc3e-c767c59929db',
                },
            ],
            observaciones: 'Cosecha de prueba',
        };

        const res = await controlador.registrar(dto, contexto);
        expect(res).toEqual({ id: 'cosecha-1' });
        expect(mockRegistrar.ejecutar).toHaveBeenCalledWith(
            expect.objectContaining({
                empresaId: contexto.empresaId,
                chacraId: dto.chacraId,
                loteId: dto.loteId,
            }),
        );
    });

    it('POST /cosechas/:id/pesajes debe delegar a RegistrarPesajeCosechaCasoUso', async () => {
        mockPesaje.ejecutar.mockResolvedValue({ id: 'pesaje-1', pesoNeto: 10000 });

        const dto = {
            momento: MomentoPesaje.ORIGEN,
            balanza: 'Báscula 1',
            pesoBruto: 15000,
            pesoTara: 5000,
            unidadId: '01a20d79-0203-7748-bc3e-c767c59929db',
        };

        const res = await controlador.registrarPesaje('cosecha-1', dto, contexto);
        expect(res).toEqual({ id: 'pesaje-1', pesoNeto: 10000 });
        expect(mockPesaje.ejecutar).toHaveBeenCalledWith({
            cosechaId: 'cosecha-1',
            empresaId: contexto.empresaId,
            pesoBruto: 15000,
            pesoTara: 5000,
            balanza: 'Báscula 1',
            momento: MomentoPesaje.ORIGEN,
            ticketArchivoId: undefined,
            observaciones: undefined,
        });
    });

    it('GET /cosechas debe delegar a ConsultarCosechasCasoUso.listarPaginado', async () => {
        mockConsultar.listarPaginado.mockResolvedValue({ elementos: [], total: 0 });

        const res = await controlador.listar({ limite: 10, desplazamiento: 0 }, contexto);
        expect(res).toEqual({ elementos: [], total: 0 });
        expect(mockConsultar.listarPaginado).toHaveBeenCalledWith({
            empresaId: contexto.empresaId,
            chacraId: undefined,
            loteId: undefined,
            implantacionId: undefined,
            cicloProductivoId: undefined,
            estado: undefined,
            limite: 10,
            desplazamiento: 0,
        });
    });

    it('GET /cosechas/:id debe delegar a ConsultarCosechasCasoUso.obtenerPorId', async () => {
        mockConsultar.obtenerPorId.mockResolvedValue({ id: 'cosecha-1' });

        const res = await controlador.obtener('cosecha-1', contexto);
        expect(res).toEqual({ id: 'cosecha-1' });
        expect(mockConsultar.obtenerPorId).toHaveBeenCalledWith('cosecha-1', contexto.empresaId);
    });

    it('GET /cosechas/:id/pesajes debe delegar a ConsultarCosechasCasoUso.listarPesajes', async () => {
        mockConsultar.listarPesajes.mockResolvedValue([]);

        const res = await controlador.listarPesajes('cosecha-1', contexto);
        expect(res).toEqual([]);
        expect(mockConsultar.listarPesajes).toHaveBeenCalledWith('cosecha-1', contexto.empresaId);
    });

    it('POST /cosechas/lineas/:id/almacenar debe delegar a DestinarLineaAlmacenamientoCasoUso', async () => {
        mockAlmacenar.ejecutar.mockResolvedValue({
            id: 'linea-1',
            cosechaId: 'cosecha-1',
            productoId: 'producto-1',
            partida: 'PART-1',
            cantidadTotal: 1000,
            cantidadAlmacenada: 500,
            cantidadDisponible: 500,
            cantidadDespachada: 0,
            unidadId: 'unidad-1',
            unidadCodigo: 'KG',
            unidadSimbolo: 'kg',
        });

        const dto = {
            almacenId: 'almacen-1',
            cantidad: 500,
            fecha: '2026-11-26T10:00:00.000Z',
        };

        const res = await controlador.almacenarLinea('linea-1', dto, contexto);
        expect(res.id).toBe('linea-1');
        expect(mockAlmacenar.ejecutar).toHaveBeenCalledWith({
            lineaCosechaId: 'linea-1',
            empresaId: contexto.empresaId,
            almacenId: dto.almacenId,
            cantidad: dto.cantidad,
            fecha: new Date(dto.fecha),
        });
    });
});
