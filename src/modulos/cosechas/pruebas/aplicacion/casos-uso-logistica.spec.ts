import { DestinarLineaAlmacenamientoCasoUso } from '../../aplicacion/casos-uso/destinar-linea-almacenamiento.caso-uso';
import { RegistrarEntregaDespachoCasoUso } from '../../aplicacion/casos-uso/registrar-entrega-despacho.caso-uso';
import { RegistrarRecepcionConciliacionCasoUso } from '../../aplicacion/casos-uso/registrar-recepcion-conciliacion.caso-uso';
import { ConsultarEntregasCasoUso } from '../../aplicacion/casos-uso/consultar-entregas.caso-uso';
import { RepositorioCosechaPuerto } from '../../aplicacion/puertos/repositorio-cosecha.puerto';
import { RepositorioEntregaPuerto } from '../../aplicacion/puertos/repositorio-entrega.puerto';
import { ConsultaEntregaPuerto, FiltrosListarEntregas } from '../../aplicacion/puertos/consulta-entrega.puerto';
import {
    ServicioEntradaExistenciasPuerto,
    ParametrosEntradaStock,
} from '../../aplicacion/puertos/servicio-entrada-existencias.puerto';
import { ValidadorDestinoTerceroPuerto } from '../../aplicacion/puertos/validador-destino-tercero.puerto';
import { Cosecha } from '../../dominio/agregados/cosecha';
import { EntregaCosecha } from '../../dominio/agregados/entrega-cosecha';
import { EstadoEntrega } from '../../dominio/enumeraciones/estado-entrega.enum';
import { ContextoAgronomicoSnapshot } from '../../dominio/objetos-valor/contexto-agronomico-snapshot.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { EntregaDetalleLectura, ResultadoPaginadoEntregas } from '../../aplicacion/modelos-lectura/entrega.modelos-lectura';
import {
    ErrorSobreasignacionCosechaException,
    ErrorEntregaNoEncontradaException,
    ErrorConciliacionDestinoInvalidaException,
    ErrorDespachoInvalidoException,
} from '../../dominio/errores/errores-cosechas';

class RepositorioCosechaLogisticaEnMemoria implements RepositorioCosechaPuerto {
    public cosechas = new Map<string, Cosecha>();

    async guardar(cosecha: Cosecha): Promise<void> {
        this.cosechas.set(cosecha.id, cosecha);
    }

    async buscarPorId(id: string): Promise<Cosecha | null> {
        return this.cosechas.get(id) ?? null;
    }

    async buscarPorIdYEmpresa(id: string, empresaId: string): Promise<Cosecha | null> {
        const c = this.cosechas.get(id);
        if (c && c.empresaId === empresaId) {
            return c;
        }
        return null;
    }

    async buscarPorLineaId(lineaId: string, empresaId: string): Promise<Cosecha | null> {
        for (const c of this.cosechas.values()) {
            if (c.empresaId === empresaId && c.lineas.some((l) => l.id === lineaId)) {
                return c;
            }
        }
        return null;
    }
}

class RepositorioEntregaEnMemoria implements RepositorioEntregaPuerto {
    public entregas = new Map<string, EntregaCosecha>();

    async guardar(entrega: EntregaCosecha): Promise<void> {
        this.entregas.set(entrega.id, entrega);
    }

    async buscarPorId(id: string): Promise<EntregaCosecha | null> {
        return this.entregas.get(id) ?? null;
    }

    async buscarPorIdYEmpresa(id: string, empresaId: string): Promise<EntregaCosecha | null> {
        const e = this.entregas.get(id);
        if (e && e.empresaId === empresaId) {
            return e;
        }
        return null;
    }
}

class ConsultaEntregaEnMemoria implements ConsultaEntregaPuerto {
    constructor(private readonly repo: RepositorioEntregaEnMemoria) {}

    async listarPaginado(filtros: FiltrosListarEntregas): Promise<ResultadoPaginadoEntregas> {
        const lista = Array.from(this.repo.entregas.values())
            .filter((e) => e.empresaId === filtros.empresaId)
            .map((e) => ({
                id: e.id,
                empresaId: e.empresaId,
                numeroRemito: e.numeroRemito.valor,
                destinoTerceroId: e.destinoTerceroId,
                fechaSalida: e.fechaSalida,
                estado: e.estado,
                totalDespachado: e.totalDespachado,
                cantidadLineas: e.lineas.length,
            }));

        return {
            elementos: lista.slice(filtros.desplazamiento, filtros.desplazamiento + filtros.limite),
            total: lista.length,
            limite: filtros.limite,
            desplazamiento: filtros.desplazamiento,
        };
    }

    async obtenerDetallePorId(id: string, empresaId: string): Promise<EntregaDetalleLectura | null> {
        const e = await this.repo.buscarPorIdYEmpresa(id, empresaId);
        if (!e) return null;
        return {
            id: e.id,
            empresaId: e.empresaId,
            numeroRemito: e.numeroRemito.valor,
            destinoTerceroId: e.destinoTerceroId,
            fechaSalida: e.fechaSalida,
            choferNombre: e.transporte.choferNombre,
            vehiculoPatente: e.transporte.vehiculoPatente,
            transportistaTerceroId: e.transporte.transportistaTerceroId,
            estado: e.estado,
            totalDespachado: e.totalDespachado,
            lineas: e.lineas.map((l) => ({
                id: l.id,
                entregaId: l.entregaId,
                lineaCosechaId: l.lineaCosechaId,
                cosechaId: l.cosechaId,
                productoId: l.productoId,
                partida: l.partida.valor,
                cantidadDespachada: l.cantidadDespachada,
                unidadId: l.unidad.unidadId,
                unidadCodigo: l.unidad.codigo,
                unidadSimbolo: l.unidad.simbolo,
            })),
            recepcion: e.recepcion
                ? {
                      id: e.recepcion.id,
                      entregaId: e.recepcion.entregaId,
                      fechaRecepcion: e.recepcion.fechaRecepcion,
                      cantidadAceptada: e.recepcion.conciliacion.cantidadAceptada,
                      cantidadDiferencia: e.recepcion.conciliacion.cantidadDiferencia,
                      motivoDiferencia: e.recepcion.conciliacion.motivoDiferencia,
                      ticketDestinoArchivoId: e.recepcion.ticketDestinoArchivoId,
                  }
                : undefined,
        };
    }
}

class ServicioEntradaExistenciasMock implements ServicioEntradaExistenciasPuerto {
    public entradas: ParametrosEntradaStock[] = [];

    async registrarEntradaStock(params: ParametrosEntradaStock): Promise<string> {
        this.entradas.push(params);
        return 'mov-stock-001';
    }
}

class ValidadorDestinoMock implements ValidadorDestinoTerceroPuerto {
    public valido = true;

    async validarDestino(): Promise<void> {
        if (!this.valido) {
            throw new ErrorDespachoInvalidoException('El destino tercero no es válido o no pertenece a la empresa.');
        }
    }
}

describe('T04 - Aplicación: Casos de uso de Logística y Entregas (COS-UC-006 a COS-UC-008)', () => {
    let repoCosecha: RepositorioCosechaLogisticaEnMemoria;
    let repoEntrega: RepositorioEntregaEnMemoria;
    let consultaEntrega: ConsultaEntregaEnMemoria;
    let servicioExistencias: ServicioEntradaExistenciasMock;
    let validadorDestino: ValidadorDestinoMock;

    let ucAlmacenar: DestinarLineaAlmacenamientoCasoUso;
    let ucDespachar: RegistrarEntregaDespachoCasoUso;
    let ucConciliar: RegistrarRecepcionConciliacionCasoUso;
    let ucConsultar: ConsultarEntregasCasoUso;

    const empresaId = '019318b2-570a-7dc3-b8df-d5a2f5f13450';
    const destinoTerceroId = '019318b2-570a-7dc3-b8df-d5a2f5f13451';
    const unidadKg = new UnidadMedidaSnapshot('01a20d79-0203-7748-bc3e-c767c59929db', 'KILOGRAMO', 'kg', 'MASA');
    const lineaId = '019318b2-570a-7dc3-b8df-d5a2f5f13460';
    const cosechaId = '019318b2-570a-7dc3-b8df-d5a2f5f13461';

    beforeEach(() => {
        repoCosecha = new RepositorioCosechaLogisticaEnMemoria();
        repoEntrega = new RepositorioEntregaEnMemoria();
        consultaEntrega = new ConsultaEntregaEnMemoria(repoEntrega);
        servicioExistencias = new ServicioEntradaExistenciasMock();
        validadorDestino = new ValidadorDestinoMock();

        // Creamos una cosecha previa con 10.000 kg disponibles
        const cosecha = Cosecha.crear({
            id: cosechaId,
            empresaId,
            fecha: new Date('2026-11-26T08:00:00Z'),
            responsableId: '019318b2-570a-7dc3-b8df-d5a2f5f13455',
            contextoAgronomico: new ContextoAgronomicoSnapshot(
                '019318b2-570a-7dc3-b8df-d5a2f5f13452',
                '019318b2-570a-7dc3-b8df-d5a2f5f13453',
                '019318b2-570a-7dc3-b8df-d5a2f5f13454',
                '019318b2-570a-7dc3-b8df-d5a2f5f13455',
            ),
            lineasIniciales: [
                {
                    id: lineaId,
                    productoId: '019318b2-570a-7dc3-b8df-d5a2f5f13456',
                    partida: 'PART-YERBA-01',
                    clasificacion: 'HOJA_VERDE',
                    cantidadTotal: 10000,
                    unidad: unidadKg,
                },
            ],
        });
        repoCosecha.guardar(cosecha);

        ucAlmacenar = new DestinarLineaAlmacenamientoCasoUso(repoCosecha, servicioExistencias);
        ucDespachar = new RegistrarEntregaDespachoCasoUso(repoCosecha, repoEntrega, consultaEntrega, validadorDestino);
        ucConciliar = new RegistrarRecepcionConciliacionCasoUso(repoEntrega, consultaEntrega);
        ucConsultar = new ConsultarEntregasCasoUso(consultaEntrega);
    });

    describe('DestinarLineaAlmacenamientoCasoUso (COS-UC-006)', () => {
        it('debe destinar cantidad a almacén y emitir stock reduciendo disponible', async () => {
            const res = await ucAlmacenar.ejecutar({
                lineaCosechaId: lineaId,
                almacenId: '019318b2-570a-7dc3-b8df-d5a2f5f13499',
                cantidad: 4000,
                empresaId,
            });

            expect(res.cantidadAlmacenada).toBe(4000);
            expect(res.cantidadDisponible).toBe(6000);
            expect(servicioExistencias.entradas.length).toBe(1);
            expect(servicioExistencias.entradas[0].cantidad).toBe(4000);
        });

        it('debe rechazar almacenamiento que supere cantidad disponible (COS-BR-008)', async () => {
            await expect(
                ucAlmacenar.ejecutar({
                    lineaCosechaId: lineaId,
                    almacenId: '019318b2-570a-7dc3-b8df-d5a2f5f13499',
                    cantidad: 15000,
                    empresaId,
                }),
            ).rejects.toThrow(ErrorSobreasignacionCosechaException);
        });
    });

    describe('RegistrarEntregaDespachoCasoUso (COS-UC-007)', () => {
        it('debe emitir despacho directo con remito y descontar cantidad de la línea', async () => {
            const entrega = await ucDespachar.ejecutar({
                empresaId,
                numeroRemito: 'R-0001-00008888',
                destinoTerceroId,
                fechaSalida: new Date('2026-11-26T10:00:00Z'),
                choferNombre: 'Raúl Díaz',
                vehiculoPatente: 'CD 789 EF',
                lineas: [
                    {
                        lineaCosechaId: lineaId,
                        cantidadDespachada: 6000,
                    },
                ],
            });

            expect(entrega.id).toBeDefined();
            expect(entrega.estado).toBe(EstadoEntrega.DESPACHADO);
            expect(entrega.totalDespachado).toBe(6000);

            // Verificamos que la línea de cosecha descontó lo despachado
            const cosechaActualizada = await repoCosecha.buscarPorId(cosechaId);
            expect(cosechaActualizada?.lineas[0].cantidadDespachada).toBe(6000);
            expect(cosechaActualizada?.lineas[0].cantidadDisponible).toBe(4000);
        });

        it('debe rechazar despacho si la cantidad solicitada excede la disponible (COS-BR-008)', async () => {
            await expect(
                ucDespachar.ejecutar({
                    empresaId,
                    numeroRemito: 'R-0001-00008888',
                    destinoTerceroId,
                    fechaSalida: new Date(),
                    lineas: [
                        {
                            lineaCosechaId: lineaId,
                            cantidadDespachada: 12000,
                        },
                    ],
                }),
            ).rejects.toThrow(ErrorSobreasignacionCosechaException);
        });
    });

    describe('RegistrarRecepcionConciliacionCasoUso (COS-UC-008)', () => {
        it('debe asentar recepción en destino conciliando mermas justificadas', async () => {
            const entrega = await ucDespachar.ejecutar({
                empresaId,
                numeroRemito: 'R-0001-00008888',
                destinoTerceroId,
                fechaSalida: new Date('2026-11-26T10:00:00Z'),
                lineas: [
                    {
                        lineaCosechaId: lineaId,
                        cantidadDespachada: 10000,
                    },
                ],
            });

            const conciliada = await ucConciliar.ejecutar({
                entregaId: entrega.id,
                empresaId,
                fechaRecepcion: new Date('2026-11-26T16:00:00Z'),
                cantidadAceptada: 9750,
                motivoDiferencia: 'Merma por evaporación y secado',
            });

            expect(conciliada.estado).toBe(EstadoEntrega.CONCILIADO);
            expect(conciliada.recepcion?.cantidadAceptada).toBe(9750);
            expect(conciliada.recepcion?.cantidadDiferencia).toBe(250);
            expect(conciliada.recepcion?.motivoDiferencia).toBe('Merma por evaporación y secado');
        });

        it('debe rechazar recepción ante merma sin motivo (COS-BR-010)', async () => {
            const entrega = await ucDespachar.ejecutar({
                empresaId,
                numeroRemito: 'R-0001-00008888',
                destinoTerceroId,
                fechaSalida: new Date(),
                lineas: [
                    {
                        lineaCosechaId: lineaId,
                        cantidadDespachada: 5000,
                    },
                ],
            });

            await expect(
                ucConciliar.ejecutar({
                    entregaId: entrega.id,
                    empresaId,
                    fechaRecepcion: new Date(),
                    cantidadAceptada: 4800,
                    motivoDiferencia: '',
                }),
            ).rejects.toThrow(ErrorConciliacionDestinoInvalidaException);
        });

        it('debe rechazar recepción si la entrega no existe', async () => {
            await expect(
                ucConciliar.ejecutar({
                    entregaId: '019318b2-570a-7dc3-b8df-d5a2f5f19999',
                    empresaId,
                    fechaRecepcion: new Date(),
                    cantidadAceptada: 5000,
                }),
            ).rejects.toThrow(ErrorEntregaNoEncontradaException);
        });
    });
});
