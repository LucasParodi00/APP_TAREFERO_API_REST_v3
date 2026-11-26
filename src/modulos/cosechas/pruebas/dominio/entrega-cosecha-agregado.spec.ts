import { EntregaCosecha } from '../../dominio/agregados/entrega-cosecha';
import { LineaEntrega } from '../../dominio/entidades/linea-entrega';
import { RecepcionConciliacion } from '../../dominio/entidades/recepcion-conciliacion';
import { EstadoEntrega } from '../../dominio/enumeraciones/estado-entrega.enum';
import { RemitoTraslado } from '../../dominio/objetos-valor/remito-traslado.vo';
import { TrazabilidadTransporte } from '../../dominio/objetos-valor/trazabilidad-transporte.vo';
import { PartidaCosecha } from '../../dominio/objetos-valor/partida-cosecha.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { LineaCosecha } from '../../dominio/entidades/linea-cosecha';
import {
    ErrorDespachoInvalidoException,
    ErrorConciliacionDestinoInvalidaException,
    ErrorEstadoEntregaInvalidoException,
    ErrorLineaCosechaInvalidaException,
} from '../../dominio/errores/errores-cosechas';

describe('T02 - Dominio: EntregaCosecha, LineaEntrega y RecepcionConciliacion (COS-BR-008 a BR-010)', () => {
    const empresaId = '019318b2-570a-7dc3-b8df-d5a2f5f13450';
    const destinoTerceroId = '019318b2-570a-7dc3-b8df-d5a2f5f13451';
    const unidadKg = new UnidadMedidaSnapshot('01a20d79-0203-7748-bc3e-c767c59929db', 'KILOGRAMO', 'kg', 'MASA');
    const productoYerbaId = '019318b2-570a-7dc3-b8df-d5a2f5f13452';

    describe('Control de ruta de salida en LineaCosecha (COS-BR-008)', () => {
        it('debe permitir asignar almacén y despacho dentro de la cantidad total cosechada', () => {
            const linea = LineaCosecha.crear({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                cosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f13461',
                productoId: productoYerbaId,
                partida: new PartidaCosecha('PART-01'),
                clasificacion: 'ESTANDAR',
                cantidadTotal: 10000,
                unidad: unidadKg,
            });

            expect(linea.cantidadDisponible).toBe(10000);

            // 4.000 kg a almacén
            linea.asignarAlmacenamiento(4000);
            expect(linea.cantidadAlmacenada).toBe(4000);
            expect(linea.cantidadDisponible).toBe(6000);

            // 6.000 kg a despacho
            linea.asignarDespacho(6000);
            expect(linea.cantidadDespachada).toBe(6000);
            expect(linea.cantidadDisponible).toBe(0);
        });

        it('debe rechazar sobreasignación cuando se intenta asignar más de lo disponible (COS-BR-008)', () => {
            const linea = LineaCosecha.crear({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                cosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f13461',
                productoId: productoYerbaId,
                partida: new PartidaCosecha('PART-01'),
                clasificacion: 'ESTANDAR',
                cantidadTotal: 10000,
                unidad: unidadKg,
            });

            linea.asignarAlmacenamiento(4000);
            expect(() => linea.asignarDespacho(7000)).toThrow(ErrorLineaCosechaInvalidaException);
        });
    });

    describe('EntregaCosecha (Agregado Raíz) y Líneas (COS-BR-009, COS-BR-010)', () => {
        it('debe crear un despacho directo con remito, transporte y líneas en estado DESPACHADO (COS-BR-009)', () => {
            const entrega = EntregaCosecha.crearDespacho({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13470',
                empresaId,
                numeroRemito: new RemitoTraslado('R-0001-00005555'),
                destinoTerceroId,
                fechaSalida: new Date('2026-11-26T09:00:00Z'),
                transporte: new TrazabilidadTransporte('Carlos López', 'AB 345 CD'),
                lineas: [
                    {
                        lineaCosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                        cosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f13461',
                        productoId: productoYerbaId,
                        partida: new PartidaCosecha('PART-01'),
                        cantidadDespachada: 8000,
                        unidad: unidadKg,
                    },
                ],
            });

            expect(entrega.id).toBe('019318b2-570a-7dc3-b8df-d5a2f5f13470');
            expect(entrega.estado).toBe(EstadoEntrega.DESPACHADO);
            expect(entrega.totalDespachado).toBe(8000);
            expect(entrega.recepcion).toBeUndefined();
        });

        it('debe rechazar despacho sin líneas o sin destino', () => {
            expect(() =>
                EntregaCosecha.crearDespacho({
                    id: '019318b2-570a-7dc3-b8df-d5a2f5f13470',
                    empresaId,
                    numeroRemito: new RemitoTraslado('R-0001-00005555'),
                    destinoTerceroId: '',
                    fechaSalida: new Date(),
                    transporte: new TrazabilidadTransporte(),
                    lineas: [],
                }),
            ).toThrow(ErrorDespachoInvalidoException);
        });

        it('debe asentar recepción y conciliación con merma justificada y pasar a CONCILIADO (COS-BR-010)', () => {
            const entrega = EntregaCosecha.crearDespacho({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13470',
                empresaId,
                numeroRemito: new RemitoTraslado('R-0001-00005555'),
                destinoTerceroId,
                fechaSalida: new Date('2026-11-26T09:00:00Z'),
                transporte: new TrazabilidadTransporte('Carlos López', 'AB 345 CD'),
                lineas: [
                    {
                        lineaCosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                        cosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f13461',
                        productoId: productoYerbaId,
                        partida: new PartidaCosecha('PART-01'),
                        cantidadDespachada: 10000,
                        unidad: unidadKg,
                    },
                ],
            });

            const recepcion = entrega.asentarRecepcionYConciliacion({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13480',
                fechaRecepcion: new Date('2026-11-26T14:00:00Z'),
                cantidadAceptada: 9800,
                motivoDiferencia: 'Merma por impurezas y palo',
                ticketDestinoArchivoId: '019318b2-570a-7dc3-b8df-d5a2f5f13490',
            });

            expect(entrega.estado).toBe(EstadoEntrega.CONCILIADO);
            expect(recepcion.conciliacion.cantidadAceptada).toBe(9800);
            expect(recepcion.conciliacion.cantidadDiferencia).toBe(200);
            expect(recepcion.conciliacion.motivoDiferencia).toBe('Merma por impurezas y palo');
            expect(entrega.totalDespachado).toBe(10000); // Se conserva inmutable lo original
        });

        it('debe impedir asentar recepción si la entrega ya fue conciliada', () => {
            const entrega = EntregaCosecha.crearDespacho({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13470',
                empresaId,
                numeroRemito: new RemitoTraslado('R-0001-00005555'),
                destinoTerceroId,
                fechaSalida: new Date(),
                transporte: new TrazabilidadTransporte(),
                lineas: [
                    {
                        lineaCosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                        cosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f13461',
                        productoId: productoYerbaId,
                        partida: new PartidaCosecha('PART-01'),
                        cantidadDespachada: 5000,
                        unidad: unidadKg,
                    },
                ],
            });

            entrega.asentarRecepcionYConciliacion({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13480',
                fechaRecepcion: new Date(),
                cantidadAceptada: 5000,
            });

            expect(() =>
                entrega.asentarRecepcionYConciliacion({
                    id: '019318b2-570a-7dc3-b8df-d5a2f5f13481',
                    fechaRecepcion: new Date(),
                    cantidadAceptada: 5000,
                }),
            ).toThrow(ErrorEstadoEntregaInvalidoException);
        });
    });
});
