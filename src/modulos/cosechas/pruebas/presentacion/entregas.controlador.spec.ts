import { EntregasControlador } from '../../presentacion/controladores/entregas.controlador';
import { EstadoEntrega } from '../../dominio/enumeraciones/estado-entrega.enum';
import { ContextoSolicitud } from '../../../../comun/aplicacion';

describe('T08 - Presentación Cosechas: EntregasControlador (COS-UC-007, COS-UC-008)', () => {
    let controlador: EntregasControlador;
    let mockRegistrarEntrega: any;
    let mockRegistrarRecepcion: any;
    let mockConsultarEntregas: any;

    const contexto: ContextoSolicitud = {
        empresaId: '01a20d79-0001-7000-8000-000000000001',
        actorId: '01a20d79-0002-7000-8000-000000000002',
        solicitudId: '01a20d79-0003-7000-8000-000000000003',
        roles: ['Capataz'],
        permisos: ['COS-UC-007', 'COS-UC-008'],
    };

    beforeEach(() => {
        mockRegistrarEntrega = { ejecutar: jest.fn() };
        mockRegistrarRecepcion = { ejecutar: jest.fn() };
        mockConsultarEntregas = {
            listarPaginado: jest.fn(),
            obtenerPorId: jest.fn(),
        };

        controlador = new EntregasControlador(mockRegistrarEntrega, mockRegistrarRecepcion, mockConsultarEntregas);
    });

    it('POST /cosechas/entregas debe delegar a RegistrarEntregaDespachoCasoUso', async () => {
        mockRegistrarEntrega.ejecutar.mockResolvedValue({ id: 'entrega-1', estado: EstadoEntrega.DESPACHADO });

        const dto = {
            numeroRemito: 'R-0001-00001234',
            destinoTerceroId: '01a20d79-0001-7000-8000-000000000099',
            fechaSalida: '2026-11-26T10:00:00.000Z',
            choferNombre: 'Juan Chofer',
            vehiculoPatente: 'AB123CD',
            lineas: [
                {
                    lineaCosechaId: '01a20d79-0001-7000-8000-000000000010',
                    cantidadDespachada: 5000,
                },
            ],
        };

        const res = await controlador.registrar(dto, contexto);
        expect(res).toEqual({ id: 'entrega-1', estado: EstadoEntrega.DESPACHADO });
        expect(mockRegistrarEntrega.ejecutar).toHaveBeenCalledWith(
            expect.objectContaining({
                empresaId: contexto.empresaId,
                numeroRemito: dto.numeroRemito,
                destinoTerceroId: dto.destinoTerceroId,
                choferNombre: dto.choferNombre,
            }),
        );
    });

    it('GET /cosechas/entregas debe delegar a ConsultarEntregasCasoUso.listarPaginado', async () => {
        mockConsultarEntregas.listarPaginado.mockResolvedValue({
            elementos: [],
            total: 0,
            limite: 20,
            desplazamiento: 0,
        });

        const query = {
            destinoTerceroId: '01a20d79-0001-7000-8000-000000000099',
            estado: EstadoEntrega.DESPACHADO,
            limite: 10,
            desplazamiento: 0,
        };

        const res = await controlador.listar(query, contexto);
        expect(res.total).toBe(0);
        expect(mockConsultarEntregas.listarPaginado).toHaveBeenCalledWith({
            empresaId: contexto.empresaId,
            destinoTerceroId: query.destinoTerceroId,
            estado: query.estado,
            limite: 10,
            desplazamiento: 0,
        });
    });

    it('GET /cosechas/entregas/:id debe delegar a ConsultarEntregasCasoUso.obtenerPorId', async () => {
        mockConsultarEntregas.obtenerPorId.mockResolvedValue({
            id: 'entrega-1',
            numeroRemito: 'R-0001-00001234',
        });

        const res = await controlador.obtener('entrega-1', contexto);
        expect(res.id).toBe('entrega-1');
        expect(mockConsultarEntregas.obtenerPorId).toHaveBeenCalledWith('entrega-1', contexto.empresaId);
    });

    it('POST /cosechas/entregas/:id/recepcion-conciliacion debe delegar a RegistrarRecepcionConciliacionCasoUso', async () => {
        mockRegistrarRecepcion.ejecutar.mockResolvedValue({
            id: 'entrega-1',
            estado: EstadoEntrega.CONCILIADO,
            cantidadAceptada: 4800,
            cantidadDiferencia: -200,
        });

        const dto = {
            fechaRecepcion: '2026-11-26T18:00:00.000Z',
            cantidadAceptada: 4800,
            motivoDiferencia: 'Merma por deshidratación en viaje',
            ticketDestinoArchivoId: 'ticket-1',
        };

        const res = await controlador.registrarRecepcion('entrega-1', dto, contexto);
        expect(res.estado).toBe(EstadoEntrega.CONCILIADO);
        expect(mockRegistrarRecepcion.ejecutar).toHaveBeenCalledWith(
            expect.objectContaining({
                entregaId: 'entrega-1',
                empresaId: contexto.empresaId,
                cantidadAceptada: 4800,
                motivoDiferencia: 'Merma por deshidratación en viaje',
            }),
        );
    });
});
