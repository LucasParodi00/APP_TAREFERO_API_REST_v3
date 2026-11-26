import { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    CrearOrdenLaborCasoUso,
    PlanificarOrdenLaborCasoUso,
    ModificarOrdenLaborCasoUso,
    CompletarOrdenLaborCasoUso,
    CancelarOrdenLaborCasoUso,
    ConsultarOrdenLaborCasoUso,
    ListarOrdenesLaborCasoUso,
} from '../../aplicacion/casos-uso';
import {
    OrdenLaborRepositorioPuerto,
    FiltroListarOrdenesLabor,
    ResultadoPaginadoOrdenesLabor,
} from '../../aplicacion/puertos/orden-labor-repositorio.puerto';
import { TipoLaborRepositorioPuerto } from '../../aplicacion/puertos/tipo-labor-repositorio.puerto';
import { ProveedorCampaniasPuerto } from '../../aplicacion/puertos/proveedor-campanias.puerto';
import { ProveedorTerritorioPuerto, DatosLoteDto } from '../../aplicacion/puertos/proveedor-territorio.puerto';
import { ProveedorPersonalPuerto } from '../../aplicacion/puertos/proveedor-personal.puerto';
import { ProveedorObservacionesPuerto, DatosObservacionDto } from '../../aplicacion/puertos/proveedor-observaciones.puerto';
import {
    ResolvedorEmpresaPublico,
    EmpresaPublicaLectura,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { ResolvedorCampaniaLabor } from '../../dominio/servicios/resolvedor-campania-labor.servicio';
import { OrdenLabor } from '../../dominio/entidades/orden-labor.entidad';
import { TipoLabor } from '../../dominio/entidades/tipo-labor.entidad';
import { CodigoTipoLabor } from '../../dominio/objetos-valor/codigo-tipo-labor.vo';
import { NombreTipoLabor } from '../../dominio/objetos-valor/nombre-tipo-labor.vo';
import { EstadoOrdenLabor, PrioridadOrdenLabor, TipoAsignacionOrden, TipoContextoRequerido } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorAlcanceTerritorialDenegado,
    ErrorCampaniaNoResuelta,
    ErrorCampaniaAmbigua,
    ErrorLoteInactivo,
} from '../../dominio/errores/errores-labores';

class RepositorioOrdenesLaborEnMemoria implements OrdenLaborRepositorioPuerto {
    public ordenes = new Map<string, OrdenLabor>();

    guardar(orden: OrdenLabor): Promise<void> {
        this.ordenes.set(orden.id, orden);
        return Promise.resolve();
    }

    obtenerPorId(empresaId: string, id: string): Promise<OrdenLabor | null> {
        const o = this.ordenes.get(id);
        if (o && o.empresaId === empresaId) {
            return Promise.resolve(o);
        }
        return Promise.resolve(null);
    }

    listar(empresaId: string, filtro?: FiltroListarOrdenesLabor): Promise<ResultadoPaginadoOrdenesLabor> {
        let items = Array.from(this.ordenes.values()).filter((o) => o.empresaId === empresaId);
        if (filtro?.campaniaId) items = items.filter((o) => o.campaniaId === filtro.campaniaId);
        if (filtro?.estado) items = items.filter((o) => o.estado === filtro.estado);
        if (filtro?.chacraId) items = items.filter((o) => o.chacraId === filtro.chacraId);
        if (filtro?.loteId) items = items.filter((o) => o.loteId === filtro.loteId);

        const limite = filtro?.limite ?? 20;
        const desplazamiento = filtro?.desplazamiento ?? 0;
        const total = items.length;
        const elementos = items.slice(desplazamiento, desplazamiento + limite);

        return Promise.resolve({
            elementos,
            total,
            limite,
            desplazamiento,
        });
    }
}

describe('LAB-UC-003 & LAB-UC-004 — Aceptación Gherkin de Órdenes de Labor', () => {
    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const campaniaId = '018f3a2b-8c6e-7000-8000-000000000002';
    const campania2Id = '018f3a2b-8c6e-7000-8000-000000000003';
    const tipoLaborId = '018f3a2b-8c6e-7000-8000-000000000004';
    const chacraId = '018f3a2b-8c6e-7000-8000-000000000010';
    const chacraAjenaId = '018f3a2b-8c6e-7000-8000-000000000019';
    const loteId = '018f3a2b-8c6e-7000-8000-000000000011';
    const loteInactivoId = '018f3a2b-8c6e-7000-8000-000000000012';
    const observacionId = '018f3a2b-8c6e-7000-8000-000000000030';
    const cuadrillaId = '018f3a2b-8c6e-7000-8000-000000000040';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: '018f3a2b-8c6e-7000-8000-000000000091',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['LAB-UC-003', 'LAB-UC-004'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-capataz',
        actorId: '018f3a2b-8c6e-7000-8000-000000000092',
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['LAB-UC-003', 'LAB-UC-004'],
    };

    const contextoOperario: ContextoSolicitud = {
        solicitudId: 'sol-operario',
        actorId: '018f3a2b-8c6e-7000-8000-000000000093',
        empresaId,
        roles: ['OPERARIO'],
        permisos: [],
    };

    let ordenRepo: RepositorioOrdenesLaborEnMemoria;
    let tipoLaborRepoMock: jest.Mocked<TipoLaborRepositorioPuerto>;
    let campaniasMock: jest.Mocked<ProveedorCampaniasPuerto>;
    let territorioMock: jest.Mocked<ProveedorTerritorioPuerto>;
    let personalMock: jest.Mocked<ProveedorPersonalPuerto>;
    let observacionesMock: jest.Mocked<ProveedorObservacionesPuerto>;
    let empresaMock: jest.Mocked<ResolvedorEmpresaPublico>;

    let crearOrdenCasoUso: CrearOrdenLaborCasoUso;
    let planificarOrdenCasoUso: PlanificarOrdenLaborCasoUso;
    let completarOrdenCasoUso: CompletarOrdenLaborCasoUso;
    let cancelarOrdenCasoUso: CancelarOrdenLaborCasoUso;
    let modificarOrdenCasoUso: ModificarOrdenLaborCasoUso;

    beforeEach(() => {
        ordenRepo = new RepositorioOrdenesLaborEnMemoria();

        const tipoActivo = TipoLabor.crear({
            id: tipoLaborId,
            empresaId,
            codigo: new CodigoTipoLabor('CORTE_PASTO'),
            nombre: new NombreTipoLabor('Corte de pasto'),
            contextosRequeridos: [TipoContextoRequerido.LOTE],
            magnitudes: [],
        });

        tipoLaborRepoMock = {
            guardar: jest.fn(),
            obtenerPorId: jest.fn().mockImplementation((_eId, id) => {
                if (id === tipoLaborId) return Promise.resolve(tipoActivo);
                return Promise.resolve(null);
            }),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            buscarPorNombre: jest.fn().mockResolvedValue(null),
            listar: jest.fn().mockResolvedValue({ elementos: [tipoActivo], total: 1, limite: 20, desplazamiento: 0 }),
        };

        campaniasMock = {
            obtenerCampaniasActivas: jest.fn().mockResolvedValue([
                {
                    id: campaniaId,
                    nombre: 'Campaña Única 2026',
                    fechaInicio: new Date('2026-01-01'),
                    fechaFin: new Date('2026-12-31'),
                    lotesIds: [loteId],
                },
            ]),
            obtenerCampaniaPorId: jest.fn().mockImplementation((_eId, id) => {
                if (id === campaniaId) {
                    return Promise.resolve({
                        id: campaniaId,
                        nombre: 'Campaña Única 2026',
                        fechaInicio: new Date('2026-01-01'),
                        fechaFin: new Date('2026-12-31'),
                        lotesIds: [loteId],
                    });
                }
                if (id === campania2Id) {
                    return Promise.resolve({
                        id: campania2Id,
                        nombre: 'Campaña 2 2026',
                        fechaInicio: new Date('2026-01-01'),
                        fechaFin: new Date('2026-12-31'),
                        lotesIds: [loteId],
                    });
                }
                return Promise.resolve(null);
            }),
        };

        territorioMock = {
            obtenerLote: jest.fn().mockImplementation((_eId, id) => {
                if (id === loteId) {
                    return Promise.resolve({ id, chacraId, nombre: 'L1', activo: true });
                }
                if (id === loteInactivoId) {
                    return Promise.resolve({ id, chacraId, nombre: 'L2', activo: false });
                }
                return Promise.resolve(null);
            }),
            validarLoteActivo: jest.fn().mockImplementation((_eId, id) => {
                if (id === loteInactivoId) return Promise.resolve(false);
                return Promise.resolve(true);
            }),
            validarChacraAsignada: jest.fn().mockImplementation((_eId, id, actorId) => {
                if (id === chacraAjenaId) return Promise.resolve(false);
                return Promise.resolve(true);
            }),
        };

        personalMock = {
            validarEmpleadoActivo: jest.fn().mockResolvedValue(true),
            validarCuadrillaActiva: jest.fn().mockResolvedValue(true),
        };

        observacionesMock = {
            obtenerObservacion: jest.fn().mockImplementation((_eId, id) => {
                if (id === observacionId) {
                    return Promise.resolve({
                        id,
                        empresaId,
                        urgencia: 'ALTA',
                        chacraId,
                        loteId,
                        tipoLaborId,
                    });
                }
                return Promise.resolve(null);
            }),
        };

        empresaMock = {
            resolverPorId: jest.fn().mockImplementation((id: string) => {
                if (id === empresaId) {
                    return Promise.resolve({ id, alias: 'empresa-test', estado: 'ACTIVA' });
                }
                return Promise.resolve(null);
            }),
            resolverPorAlias: jest.fn(),
        };

        const resolvedor = new ResolvedorCampaniaLabor();

        crearOrdenCasoUso = new CrearOrdenLaborCasoUso(
            ordenRepo,
            tipoLaborRepoMock,
            campaniasMock,
            territorioMock,
            personalMock,
            observacionesMock,
            empresaMock,
            resolvedor,
        );

        planificarOrdenCasoUso = new PlanificarOrdenLaborCasoUso(ordenRepo, territorioMock, empresaMock);

        completarOrdenCasoUso = new CompletarOrdenLaborCasoUso(ordenRepo, territorioMock, empresaMock);

        cancelarOrdenCasoUso = new CancelarOrdenLaborCasoUso(ordenRepo, territorioMock, empresaMock);

        modificarOrdenCasoUso = new ModificarOrdenLaborCasoUso(ordenRepo, territorioMock, personalMock, empresaMock);
    });

    describe('LAB-UC-003 — Crear y planificar una Orden de Labor', () => {
        it('@AC-01: Planificar corte de pasto con Campaña resuelta', async () => {
            const res = await crearOrdenCasoUso.ejecutar(
                {
                    tipoLaborId,
                    chacraId,
                    loteId,
                    inicioPrevisto: '2026-11-25T08:00:00Z',
                    planificarInmediatamente: true,
                    asignaciones: [
                        {
                            tipoAsignacion: TipoAsignacionOrden.CUADRILLA,
                            cuadrillaId,
                        },
                    ],
                },
                contextoAdmin,
            );

            expect(res.estado).toBe(EstadoOrdenLabor.PLANIFICADA);
            expect(res.campaniaId).toBe(campaniaId);
            expect(res.asignaciones).toHaveLength(1);
        });

        it('@AC-02: Planificar sin participantes anticipados', async () => {
            const res = await crearOrdenCasoUso.ejecutar(
                {
                    tipoLaborId,
                    chacraId,
                    loteId,
                    inicioPrevisto: '2026-11-25T08:00:00Z',
                    planificarInmediatamente: true,
                    asignaciones: [],
                },
                contextoAdmin,
            );

            expect(res.estado).toBe(EstadoOrdenLabor.PLANIFICADA);
            expect(res.asignaciones).toHaveLength(0);
        });

        it('@AC-03: Rechazar contexto sin Campaña activa', async () => {
            campaniasMock.obtenerCampaniasActivas.mockResolvedValueOnce([]);

            await expect(
                crearOrdenCasoUso.ejecutar(
                    {
                        tipoLaborId,
                        chacraId,
                        loteId,
                        inicioPrevisto: '2026-11-25T08:00:00Z',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorCampaniaNoResuelta);
        });

        it('@AC-04: Permitir planificación al Capataz', async () => {
            const res = await crearOrdenCasoUso.ejecutar(
                {
                    tipoLaborId,
                    chacraId,
                    loteId,
                    inicioPrevisto: '2026-11-25T08:00:00Z',
                    planificarInmediatamente: true,
                },
                contextoCapataz,
            );

            expect(res.estado).toBe(EstadoOrdenLabor.PLANIFICADA);
            expect(res.creadaPorCuentaId).toBe(contextoCapataz.actorId);
        });

        it('@AC-05: Denegar planificación sin rol autorizado', async () => {
            await expect(
                crearOrdenCasoUso.ejecutar(
                    {
                        tipoLaborId,
                        chacraId,
                        loteId,
                        inicioPrevisto: '2026-11-25T08:00:00Z',
                    },
                    contextoOperario,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('@AC-06: Desambiguar una labor general', async () => {
            const res = await crearOrdenCasoUso.ejecutar(
                {
                    tipoLaborId,
                    campaniaId: campania2Id,
                    chacraId,
                    loteId,
                    inicioPrevisto: '2026-11-25T08:00:00Z',
                    planificarInmediatamente: true,
                },
                contextoAdmin,
            );

            expect(res.campaniaId).toBe(campania2Id);
            expect(res.estado).toBe(EstadoOrdenLabor.PLANIFICADA);
        });

        it('@AC-07: Rechazar una ambigüedad sin resolver', async () => {
            campaniasMock.obtenerCampaniasActivas.mockResolvedValueOnce([
                { id: campaniaId, nombre: 'C1', fechaInicio: new Date('2026-01-01') },
                { id: campania2Id, nombre: 'C2', fechaInicio: new Date('2026-01-01') },
            ]);

            await expect(
                crearOrdenCasoUso.ejecutar(
                    {
                        tipoLaborId,
                        chacraId,
                        loteId,
                        inicioPrevisto: '2026-11-25T08:00:00Z',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorCampaniaAmbigua);
        });

        it('@AC-08: Crear una Orden desde una Observación', async () => {
            const res = await crearOrdenCasoUso.ejecutar(
                {
                    tipoLaborId,
                    chacraId,
                    loteId,
                    inicioPrevisto: '2026-11-25T08:00:00Z',
                    observacionOrigenId: observacionId,
                    planificarInmediatamente: true,
                },
                contextoAdmin,
            );

            expect(res.observacionOrigenId).toBe(observacionId);
            expect(res.prioridad).toBe(PrioridadOrdenLabor.ALTA);
        });

        it('@AC-09: Denegar una Chacra no asignada al Capataz', async () => {
            await expect(
                crearOrdenCasoUso.ejecutar(
                    {
                        tipoLaborId,
                        chacraId: chacraAjenaId,
                        loteId,
                        inicioPrevisto: '2026-11-25T08:00:00Z',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorAlcanceTerritorialDenegado);
        });

        it('@AC-10: Rechazar trabajo nuevo sobre un Lote inactivo', async () => {
            await expect(
                crearOrdenCasoUso.ejecutar(
                    {
                        tipoLaborId,
                        chacraId,
                        loteId: loteInactivoId,
                        inicioPrevisto: '2026-11-25T08:00:00Z',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorLoteInactivo);
        });
    });

    describe('LAB-UC-004 — Mantener una Orden de Labor', () => {
        let ordenPlanificadaId: string;

        beforeEach(async () => {
            const res = await crearOrdenCasoUso.ejecutar(
                {
                    tipoLaborId,
                    chacraId,
                    loteId,
                    inicioPrevisto: '2026-11-25T08:00:00Z',
                    planificarInmediatamente: true,
                },
                contextoAdmin,
            );
            ordenPlanificadaId = res.id;
        });

        it('@AC-01: Completar una Orden con varias jornadas', async () => {
            const res = await completarOrdenCasoUso.ejecutar(ordenPlanificadaId, contextoAdmin);
            expect(res.estado).toBe(EstadoOrdenLabor.COMPLETADA);
        });

        it('@AC-02: Cancelar el remanente', async () => {
            const res = await cancelarOrdenCasoUso.ejecutar(
                ordenPlanificadaId,
                { motivoCancelacion: 'Cancelado por heladas' },
                contextoAdmin,
            );
            expect(res.estado).toBe(EstadoOrdenLabor.CANCELADA);
            expect(res.motivoCancelacion).toBe('Cancelado por heladas');
        });

        it('@AC-03: Permitir completar una Orden al Capataz', async () => {
            const res = await completarOrdenCasoUso.ejecutar(ordenPlanificadaId, contextoCapataz);
            expect(res.estado).toBe(EstadoOrdenLabor.COMPLETADA);
        });

        it('@AC-04: Denegar mantenimiento sin rol autorizado', async () => {
            await expect(
                modificarOrdenCasoUso.ejecutar(ordenPlanificadaId, { notas: 'Modificación espuria' }, contextoOperario),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });
});
