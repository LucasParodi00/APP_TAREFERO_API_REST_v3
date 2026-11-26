import { Cosecha } from '../../dominio/agregados/cosecha';
import { LineaCosecha } from '../../dominio/entidades/linea-cosecha';
import { PesajeCosecha } from '../../dominio/entidades/pesaje-cosecha';
import { EstadoCosecha } from '../../dominio/enumeraciones/estado-cosecha.enum';
import { MomentoPesaje } from '../../dominio/enumeraciones/momento-pesaje.enum';
import { ContextoAgronomicoSnapshot } from '../../dominio/objetos-valor/contexto-agronomico-snapshot.vo';
import { PartidaCosecha } from '../../dominio/objetos-valor/partida-cosecha.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import {
    ErrorContextoAgronomicoInvalidoException,
    ErrorPesajeInvalidoException,
    ErrorEstadoCosechaInvalidoException,
    ErrorLineaCosechaInvalidaException,
} from '../../dominio/errores/errores-cosechas';

describe('T02 - Dominio: Entidades Cosecha, LineaCosecha y PesajeCosecha (COS-BR-006, COS-BR-007)', () => {
    const empresaId = '019318b2-570a-7dc3-b8df-d5a2f5f13450';
    const responsableId = '019318b2-570a-7dc3-b8df-d5a2f5f13451';
    const contexto = new ContextoAgronomicoSnapshot(
        '019318b2-570a-7dc3-b8df-d5a2f5f13452',
        '019318b2-570a-7dc3-b8df-d5a2f5f13453',
        '019318b2-570a-7dc3-b8df-d5a2f5f13454',
        '019318b2-570a-7dc3-b8df-d5a2f5f13455',
    );
    const unidadKg = new UnidadMedidaSnapshot('01a20d79-0203-7748-bc3e-c767c59929db', 'KILOGRAMO', 'kg', 'MASA');
    const productoYerbaId = '019318b2-570a-7dc3-b8df-d5a2f5f13456';

    describe('LineaCosecha', () => {
        it('debe calcular cantidadDisponible = cantidadTotal - almacenada - despachada', () => {
            const linea = LineaCosecha.crear({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13461',
                cosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                productoId: productoYerbaId,
                partida: new PartidaCosecha('PART-01'),
                clasificacion: 'HOJA_VERDE',
                cantidadTotal: 10000,
                unidad: unidadKg,
            });

            expect(linea.cantidadTotal).toBe(10000);
            expect(linea.cantidadDisponible).toBe(10000);
            expect(linea.cantidadAlmacenada).toBe(0);
            expect(linea.cantidadDespachada).toBe(0);
        });

        it('debe rechazar cantidadTotal <= 0', () => {
            expect(() =>
                LineaCosecha.crear({
                    id: '019318b2-570a-7dc3-b8df-d5a2f5f13461',
                    cosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                    productoId: productoYerbaId,
                    partida: new PartidaCosecha('PART-01'),
                    clasificacion: 'HOJA_VERDE',
                    cantidadTotal: 0,
                    unidad: unidadKg,
                }),
            ).toThrow(ErrorLineaCosechaInvalidaException);
        });
    });

    describe('Cosecha (Raíz de Agregado)', () => {
        it('debe crear una Cosecha válida con al menos una línea', () => {
            const cosecha = Cosecha.crear({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                empresaId,
                fecha: new Date('2026-11-25T10:00:00Z'),
                responsableId,
                contextoAgronomico: contexto,
                lineasIniciales: [
                    {
                        productoId: productoYerbaId,
                        partida: 'PART-01',
                        clasificacion: 'HOJA_VERDE',
                        cantidadTotal: 8500,
                        unidad: unidadKg,
                    },
                ],
                observaciones: 'Cosecha de prueba lote 1',
            });

            expect(cosecha.id).toBe('019318b2-570a-7dc3-b8df-d5a2f5f13460');
            expect(cosecha.estado).toBe(EstadoCosecha.CONFIRMADA);
            expect(cosecha.lineas.length).toBe(1);
            expect(cosecha.lineas[0].cantidadDisponible).toBe(8500);
            expect(cosecha.pesajes.length).toBe(0);
        });

        it('debe rechazar la creación de cosecha sin líneas de producto', () => {
            expect(() =>
                Cosecha.crear({
                    id: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                    empresaId,
                    fecha: new Date(),
                    responsableId,
                    contextoAgronomico: contexto,
                    lineasIniciales: [],
                }),
            ).toThrow(ErrorLineaCosechaInvalidaException);
        });

        it('debe registrar pesajes inmutables calculando peso neto derivado (COS-BR-007)', () => {
            const cosecha = Cosecha.crear({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                empresaId,
                fecha: new Date('2026-11-25T10:00:00Z'),
                responsableId,
                contextoAgronomico: contexto,
                lineasIniciales: [
                    {
                        productoId: productoYerbaId,
                        partida: 'PART-01',
                        clasificacion: 'HOJA_VERDE',
                        cantidadTotal: 10000,
                        unidad: unidadKg,
                    },
                ],
            });

            const pesaje1 = cosecha.registrarPesaje({
                pesoBruto: 15000,
                pesoTara: 5000,
                balanza: 'Báscula Central 01',
                momento: MomentoPesaje.ORIGEN,
                fecha: new Date('2026-11-25T11:00:00Z'),
                ticketArchivoId: '019318b2-570a-7dc3-b8df-d5a2f5f13470',
            });

            expect(pesaje1.pesada.pesoNeto).toBe(10000);
            expect(cosecha.pesajes.length).toBe(1);

            // Registro de un segundo pesaje inmutable
            const pesaje2 = cosecha.registrarPesaje({
                pesoBruto: 14800,
                pesoTara: 5000,
                balanza: 'Báscula Molino 02',
                momento: MomentoPesaje.DESTINO,
                fecha: new Date('2026-11-25T14:00:00Z'),
            });

            expect(pesaje2.pesada.pesoNeto).toBe(9800);
            expect(cosecha.pesajes.length).toBe(2);
            expect(cosecha.pesajes[0].id).toBe(pesaje1.id);
            expect(cosecha.pesajes[1].id).toBe(pesaje2.id);
        });

        it('debe impedir registrar pesajes si la cosecha está CERRADA', () => {
            const cosecha = Cosecha.crear({
                id: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                empresaId,
                fecha: new Date('2026-11-25T10:00:00Z'),
                responsableId,
                contextoAgronomico: contexto,
                lineasIniciales: [
                    {
                        productoId: productoYerbaId,
                        partida: 'PART-01',
                        clasificacion: 'HOJA_VERDE',
                        cantidadTotal: 5000,
                        unidad: unidadKg,
                    },
                ],
            });

            cosecha.cerrarCosecha();
            expect(cosecha.estado).toBe(EstadoCosecha.CERRADA);

            expect(() =>
                cosecha.registrarPesaje({
                    pesoBruto: 10000,
                    pesoTara: 4000,
                    balanza: 'Báscula',
                    momento: MomentoPesaje.ORIGEN,
                    fecha: new Date(),
                }),
            ).toThrow(ErrorEstadoCosechaInvalidoException);
        });
    });
});
