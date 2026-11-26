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
import { LineaCosecha } from '../../dominio/entidades/linea-cosecha';
import { EntregaCosecha } from '../../dominio/agregados/entrega-cosecha';
import { EstadoEntrega } from '../../dominio/enumeraciones/estado-entrega.enum';
import { EstadoCosecha } from '../../dominio/enumeraciones/estado-cosecha.enum';
import { ContextoAgronomicoSnapshot } from '../../dominio/objetos-valor/contexto-agronomico-snapshot.vo';
import { PartidaCosecha } from '../../dominio/objetos-valor/partida-cosecha.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import {
    ErrorSobreasignacionCosechaException,
    ErrorConciliacionDestinoInvalidaException,
    ErrorDespachoInvalidoException,
} from '../../dominio/errores/errores-cosechas';
import { EntregaDetalleLectura, ResultadoPaginadoEntregas } from '../../aplicacion/modelos-lectura/entrega.modelos-lectura';

class RepositorioCosechaEnMemoria implements RepositorioCosechaPuerto {
    public cosechas = new Map<string, Cosecha>();

    async guardar(cosecha: Cosecha): Promise<void> {
        this.cosechas.set(cosecha.id, cosecha);
    }

    async buscarPorId(id: string): Promise<Cosecha | null> {
        return this.cosechas.get(id) ?? null;
    }

    async buscarPorIdYEmpresa(id: string, empresaId: string): Promise<Cosecha | null> {
        const c = this.cosechas.get(id);
        if (c && c.empresaId === empresaId) return c;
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
        if (e && e.empresaId === empresaId) return e;
        return null;
    }
}

class ConsultaEntregaEnMemoria implements ConsultaEntregaPuerto {
    constructor(private readonly repo: RepositorioEntregaEnMemoria) {}

    async listarPaginado(filtros: FiltrosListarEntregas): Promise<ResultadoPaginadoEntregas> {
        const lista = Array.from(this.repo.entregas.values())
            .filter((e) => e.empresaId === filtros.empresaId)
            .filter((e) => (!filtros.destinoTerceroId ? true : e.destinoTerceroId === filtros.destinoTerceroId))
            .filter((e) => (!filtros.estado ? true : e.estado === filtros.estado))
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

class ServicioEntradaExistenciasSimulado implements ServicioEntradaExistenciasPuerto {
    public entradas: ParametrosEntradaStock[] = [];

    async registrarEntradaStock(params: ParametrosEntradaStock): Promise<string> {
        this.entradas.push(params);
        return `stock-mov-${this.entradas.length}`;
    }
}

class ValidadorDestinoTerceroSimulado implements ValidadorDestinoTerceroPuerto {
    async validarDestino(destinoTerceroId: string, empresaId: string): Promise<void> {
        if (destinoTerceroId === 'destino-invalido') {
            throw new ErrorDespachoInvalidoException('El destino indicado no es válido.');
        }
    }
}

describe('T09 - Pruebas de Aceptación Integrales: Destino a Almacén, Despacho Directo y Conciliación (COS-UC-006, COS-UC-007, COS-UC-008)', () => {
    let repoCosecha: RepositorioCosechaEnMemoria;
    let repoEntrega: RepositorioEntregaEnMemoria;
    let consultaEntrega: ConsultaEntregaEnMemoria;
    let servicioExistencias: ServicioEntradaExistenciasSimulado;
    let validadorDestino: ValidadorDestinoTerceroSimulado;

    let casoUsoAlmacenar: DestinarLineaAlmacenamientoCasoUso;
    let casoUsoDespachar: RegistrarEntregaDespachoCasoUso;
    let casoUsoRecepcionar: RegistrarRecepcionConciliacionCasoUso;
    let casoUsoConsultar: ConsultarEntregasCasoUso;

    const empresaId = '019318b2-570a-7dc3-b8df-d5a2f5f13450';
    const cosechaId = '019318b2-570a-7dc3-b8df-d5a2f5f13460';
    const lineaId = '019318b2-570a-7dc3-b8df-d5a2f5f13461';
    const productoId = '019318b2-570a-7dc3-b8df-d5a2f5f13456';
    const chacraId = '019318b2-570a-7dc3-b8df-d5a2f5f13452';
    const loteId = '019318b2-570a-7dc3-b8df-d5a2f5f13453';
    const implantacionId = '019318b2-570a-7dc3-b8df-d5a2f5f13454';
    const cicloId = '019318b2-570a-7dc3-b8df-d5a2f5f13455';

    const unidadKg = new UnidadMedidaSnapshot('01a20d79-0203-7748-bc3e-c767c59929db', 'KG', 'kg', 'Masa');

    beforeEach(() => {
        repoCosecha = new RepositorioCosechaEnMemoria();
        repoEntrega = new RepositorioEntregaEnMemoria();
        consultaEntrega = new ConsultaEntregaEnMemoria(repoEntrega);
        servicioExistencias = new ServicioEntradaExistenciasSimulado();
        validadorDestino = new ValidadorDestinoTerceroSimulado();

        casoUsoAlmacenar = new DestinarLineaAlmacenamientoCasoUso(repoCosecha, servicioExistencias);

        casoUsoDespachar = new RegistrarEntregaDespachoCasoUso(repoCosecha, repoEntrega, consultaEntrega, validadorDestino);

        casoUsoRecepcionar = new RegistrarRecepcionConciliacionCasoUso(repoEntrega, consultaEntrega);

        casoUsoConsultar = new ConsultarEntregasCasoUso(consultaEntrega);

        // Sembrar una cosecha registrada con 10.000 kg disponibles
        const linea = LineaCosecha.reconstituir({
            id: lineaId,
            cosechaId,
            productoId,
            partida: new PartidaCosecha('PART-2026-001'),
            clasificacion: 'PRIMERA',
            cantidadTotal: 10000,
            cantidadAlmacenada: 0,
            cantidadDespachada: 0,
            unidad: unidadKg,
        });

        const cosecha = Cosecha.reconstituir({
            id: cosechaId,
            empresaId,
            responsableId: '019318b2-570a-7dc3-b8df-d5a2f5f13451',
            fecha: new Date('2026-11-26T08:00:00Z'),
            contextoAgronomico: new ContextoAgronomicoSnapshot(chacraId, loteId, implantacionId, cicloId),
            estado: EstadoCosecha.CONFIRMADA,
            lineas: [linea],
            pesajes: [],
        });

        repoCosecha.guardar(cosecha);
    });

    describe('Feature: Destinar línea cosechada a almacenamiento (COS-UC-006 / COS-BR-008)', () => {
        it('Scenario: Ingreso exitoso a almacén descuenta cantidad disponible', async () => {
            // Given una línea de cosecha con 10.000 kg disponibles
            // When se destinan 4.000 kg al almacén principal
            const resultado = await casoUsoAlmacenar.ejecutar({
                lineaCosechaId: lineaId,
                empresaId,
                almacenId: 'almacen-central',
                cantidad: 4000,
            });

            // Then se genera el movimiento de existencias y se actualiza la línea
            expect(resultado.id).toBe(lineaId);
            expect(resultado.cantidadAlmacenada).toBe(4000);
            expect(resultado.cantidadDisponible).toBe(6000);
            expect(servicioExistencias.entradas.length).toBe(1);

            // And la cosecha persistida refleja los saldos
            const cActualizada = await repoCosecha.buscarPorId(cosechaId);
            const lActualizada = cActualizada!.lineas.find((l) => l.id === lineaId);
            expect(lActualizada!.cantidadAlmacenada).toBe(4000);
            expect(lActualizada!.cantidadDisponible).toBe(6000);
        });

        it('Scenario: Falla si se intenta almacenar una cantidad mayor a la disponible', async () => {
            // Given una línea de cosecha con 10.000 kg disponibles
            // When se intentan destinar 12.000 kg
            // Then se rechaza con COS_SOBREASIGNACION_COSECHA
            await expect(
                casoUsoAlmacenar.ejecutar({
                    lineaCosechaId: lineaId,
                    empresaId,
                    almacenId: 'almacen-central',
                    cantidad: 12000,
                }),
            ).rejects.toThrow(ErrorSobreasignacionCosechaException);
        });
    });

    describe('Feature: Despacho y entrega directa a terceros (COS-UC-007 / COS-BR-008, COS-BR-009)', () => {
        it('Scenario: Registro exitoso de despacho directo con remito y transporte', async () => {
            // Given una cosecha con 10.000 kg disponibles
            // When se registra una entrega por 5.000 kg con destino a un secadero
            const entrega = await casoUsoDespachar.ejecutar({
                empresaId,
                numeroRemito: 'R-0001-00000042',
                destinoTerceroId: 'secadero-san-jorge',
                fechaSalida: new Date('2026-11-26T09:00:00Z'),
                choferNombre: 'Carlos Gómez',
                vehiculoPatente: 'AE999XX',
                lineas: [
                    {
                        lineaCosechaId: lineaId,
                        cantidadDespachada: 5000,
                    },
                ],
            });

            // Then la entrega queda en estado DESPACHADO
            expect(entrega.id).toBeDefined();
            expect(entrega.estado).toBe(EstadoEntrega.DESPACHADO);
            expect(entrega.totalDespachado).toBe(5000);

            // And el disponible de la cosecha disminuye en 5.000 kg
            const cActualizada = await repoCosecha.buscarPorId(cosechaId);
            const lActualizada = cActualizada!.lineas.find((l) => l.id === lineaId);
            expect(lActualizada!.cantidadDespachada).toBe(5000);
            expect(lActualizada!.cantidadDisponible).toBe(5000);

            // And se puede consultar en el listado y detalle
            const detalle = await casoUsoConsultar.obtenerPorId(entrega.id, empresaId);
            expect(detalle).not.toBeNull();
            expect(detalle.numeroRemito).toBe('R-0001-00000042');
            expect(detalle.choferNombre).toBe('Carlos Gómez');
            expect(detalle.lineas.length).toBe(1);
        });

        it('Scenario: Falla si se intenta despachar superando el disponible acumulado', async () => {
            // Given que ya se almacenaron 7.000 kg, dejando 3.000 kg disponibles
            await casoUsoAlmacenar.ejecutar({
                lineaCosechaId: lineaId,
                empresaId,
                almacenId: 'almacen-central',
                cantidad: 7000,
            });

            // When se intenta despachar 4.000 kg
            // Then se rechaza por sobreasignación
            await expect(
                casoUsoDespachar.ejecutar({
                    empresaId,
                    numeroRemito: 'R-0001-00000043',
                    destinoTerceroId: 'secadero-san-jorge',
                    fechaSalida: new Date(),
                    lineas: [
                        {
                            lineaCosechaId: lineaId,
                            cantidadDespachada: 4000,
                        },
                    ],
                }),
            ).rejects.toThrow(ErrorSobreasignacionCosechaException);
        });
    });

    describe('Feature: Recepción en destino y conciliación de mermas (COS-UC-008 / COS-BR-010)', () => {
        let entregaId: string;

        beforeEach(async () => {
            const entrega = await casoUsoDespachar.ejecutar({
                empresaId,
                numeroRemito: 'R-0001-00000050',
                destinoTerceroId: 'secadero-san-jorge',
                fechaSalida: new Date('2026-11-26T09:00:00Z'),
                lineas: [
                    {
                        lineaCosechaId: lineaId,
                        cantidadDespachada: 6000,
                    },
                ],
            });
            entregaId = entrega.id;
        });

        it('Scenario: Recepción con merma justificada concilia la entrega', async () => {
            // Given una entrega de 6.000 kg despachada
            // When el secadero recibe 5.850 kg (150 kg de merma) con motivo especificado
            const resultado = await casoUsoRecepcionar.ejecutar({
                entregaId,
                empresaId,
                fechaRecepcion: new Date('2026-11-26T16:00:00Z'),
                cantidadAceptada: 5850,
                motivoDiferencia: 'Merma por palo descartado y evaporación',
                ticketDestinoArchivoId: 'ticket-secadero-99',
            });

            // Then el estado pasa a CONCILIADO y registra la diferencia
            expect(resultado.estado).toBe(EstadoEntrega.CONCILIADO);
            expect(resultado.recepcion).toBeDefined();
            expect(resultado.recepcion!.cantidadAceptada).toBe(5850);
            expect(resultado.recepcion!.cantidadDiferencia).toBe(150);

            // And el detalle de consulta refleja la recepción
            const detalle = await casoUsoConsultar.obtenerPorId(entregaId, empresaId);
            expect(detalle.estado).toBe(EstadoEntrega.CONCILIADO);
            expect(detalle.recepcion).toBeDefined();
            expect(detalle.recepcion!.cantidadAceptada).toBe(5850);
            expect(detalle.recepcion!.cantidadDiferencia).toBe(150);
            expect(detalle.recepcion!.motivoDiferencia).toBe('Merma por palo descartado y evaporación');
        });

        it('Scenario: Falla recepción con diferencia si no se incluye motivo obligatorio', async () => {
            // Given una entrega de 6.000 kg despachada
            // When se asienta recepción por 5.800 kg sin motivo
            // Then se rechaza con COS_CONCILIACION_DESTINO_INVALIDA
            await expect(
                casoUsoRecepcionar.ejecutar({
                    entregaId,
                    empresaId,
                    fechaRecepcion: new Date('2026-11-26T16:00:00Z'),
                    cantidadAceptada: 5800,
                    motivoDiferencia: undefined,
                }),
            ).rejects.toThrow(ErrorConciliacionDestinoInvalidaException);
        });

        it('Scenario: Recepción exacta sin diferencia se asienta como CONCILIADO con diferencia cero', async () => {
            // Given una entrega de 6.000 kg despachada
            // When se recibe exactamente 6.000 kg
            const resultado = await casoUsoRecepcionar.ejecutar({
                entregaId,
                empresaId,
                fechaRecepcion: new Date('2026-11-26T15:30:00Z'),
                cantidadAceptada: 6000,
            });

            // Then el estado pasa a CONCILIADO y diferencia es 0
            expect(resultado.estado).toBe(EstadoEntrega.CONCILIADO);
            expect(resultado.recepcion).toBeDefined();
            expect(resultado.recepcion!.cantidadDiferencia).toBe(0);
        });
    });
});
