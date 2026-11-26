import { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    IniciarEjecucionLaborCasoUso,
    RegistrarParticipacionLaborCasoUso,
    DeclararConsumosYEvidenciasCasoUso,
    CambiarEstadoOperativoEjecucionCasoUso,
    ConsultarEjecucionLaborCasoUso,
    ListarEjecucionesLaborCasoUso,
} from '../../aplicacion/casos-uso';
import {
    EjecucionLaborRepositorioPuerto,
    FiltroListarEjecucionesLabor,
    ResultadoPaginadoEjecucionesLabor,
} from '../../aplicacion/puertos/ejecucion-labor-repositorio.puerto';
import { OrdenLaborRepositorioPuerto } from '../../aplicacion/puertos/orden-labor-repositorio.puerto';
import { TipoLaborRepositorioPuerto } from '../../aplicacion/puertos/tipo-labor-repositorio.puerto';
import { ProveedorCampaniasPuerto } from '../../aplicacion/puertos/proveedor-campanias.puerto';
import { ProveedorTerritorioPuerto } from '../../aplicacion/puertos/proveedor-territorio.puerto';
import { ProveedorPersonalPuerto } from '../../aplicacion/puertos/proveedor-personal.puerto';
import { ResolvedorEmpresaPublico } from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { ResolvedorCampaniaLabor } from '../../dominio/servicios/resolvedor-campania-labor.servicio';
import { EjecucionLabor } from '../../dominio/entidades/ejecucion-labor.entidad';
import { OrdenLabor } from '../../dominio/entidades/orden-labor.entidad';
import { TipoLabor } from '../../dominio/entidades/tipo-labor.entidad';
import { CodigoTipoLabor } from '../../dominio/objetos-valor/codigo-tipo-labor.vo';
import { NombreTipoLabor } from '../../dominio/objetos-valor/nombre-tipo-labor.vo';
import { EstadoEjecucionLabor, EstadoOrdenLabor, TipoContextoRequerido, TipoEvidenciaLabor } from '../../dominio/enumeraciones';
import {
    ErrorAlcanceTerritorialDenegado,
    ErrorCancelacionInvalida,
    ErrorConsumoInvalido,
    ErrorIntervaloSuperpuesto,
    ErrorPorcentajeInvalido,
    ErrorRemuneracionFueraDeModulo,
} from '../../dominio/errores/errores-labores';

class RepositorioEjecucionesLaborEnMemoria implements EjecucionLaborRepositorioPuerto {
    public ejecuciones = new Map<string, EjecucionLabor>();

    guardar(ejecucion: EjecucionLabor): Promise<void> {
        this.ejecuciones.set(ejecucion.id, ejecucion);
        return Promise.resolve();
    }

    obtenerPorId(empresaId: string, id: string): Promise<EjecucionLabor | null> {
        const e = this.ejecuciones.get(id);
        if (e && e.empresaId === empresaId) {
            return Promise.resolve(e);
        }
        return Promise.resolve(null);
    }

    listar(empresaId: string, filtro?: FiltroListarEjecucionesLabor): Promise<ResultadoPaginadoEjecucionesLabor> {
        let items = Array.from(this.ejecuciones.values()).filter((e) => e.empresaId === empresaId);
        if (filtro?.campaniaId) items = items.filter((e) => e.campaniaId === filtro.campaniaId);
        if (filtro?.estado) items = items.filter((e) => e.estado === filtro.estado);
        if (filtro?.tipoLaborId) items = items.filter((e) => e.tipoLaborId === filtro.tipoLaborId);
        if (filtro?.ordenLaborId) items = items.filter((e) => e.ordenLaborId === filtro.ordenLaborId);

        const limite = filtro?.limite ?? 20;
        const desplazamiento = filtro?.desplazamiento ?? 0;
        const total = items.length;
        const paginados = items.slice(desplazamiento, desplazamiento + limite);

        return Promise.resolve({
            elementos: paginados,
            total,
            limite,
            desplazamiento,
        });
    }
}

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

    listar(empresaId: string): Promise<any> {
        return Promise.resolve({
            elementos: Array.from(this.ordenes.values()),
            total: this.ordenes.size,
            limite: 20,
            desplazamiento: 0,
        });
    }
}

describe('Feature: Registro y Operación de Ejecuciones de Labor (LAB-TASK-004)', () => {
    let ejecucionRepo: RepositorioEjecucionesLaborEnMemoria;
    let ordenRepo: RepositorioOrdenesLaborEnMemoria;
    let tipoLaborRepoMock: jest.Mocked<TipoLaborRepositorioPuerto>;
    let campaniasMock: jest.Mocked<ProveedorCampaniasPuerto>;
    let territorioMock: jest.Mocked<ProveedorTerritorioPuerto>;
    let personalMock: jest.Mocked<ProveedorPersonalPuerto>;
    let empresaMock: jest.Mocked<ResolvedorEmpresaPublico>;
    let resolvedorCampania: ResolvedorCampaniaLabor;

    let iniciarCasoUso: IniciarEjecucionLaborCasoUso;
    let registrarPartCasoUso: RegistrarParticipacionLaborCasoUso;
    let declararConsumosCasoUso: DeclararConsumosYEvidenciasCasoUso;
    let cambiarEstadoCasoUso: CambiarEstadoOperativoEjecucionCasoUso;
    let consultarCasoUso: ConsultarEjecucionLaborCasoUso;
    let listarCasoUso: ListarEjecucionesLaborCasoUso;

    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const campaniaId = '018f3a2b-8c6e-7000-8000-000000000002';
    const tipoLaborId = '018f3a2b-8c6e-7000-8000-000000000003';
    const ordenId = '018f3a2b-8c6e-7000-8000-000000000004';
    const chacraId = '018f3a2b-8c6e-7000-8000-000000000010';
    const loteId = '018f3a2b-8c6e-7000-8000-000000000011';
    const empleadoId = '018f3a2b-8c6e-7000-8000-000000000020';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: '018f3a2b-8c6e-7000-8000-000000000091',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['LAB-UC-005', 'LAB-UC-006', 'LAB-UC-007', 'LAB-UC-008'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-capataz',
        actorId: '018f3a2b-8c6e-7000-8000-000000000092',
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['LAB-UC-005', 'LAB-UC-006', 'LAB-UC-007', 'LAB-UC-008'],
    };

    const fechaInicio = '2026-11-25T08:00:00.000Z';
    let ordenPlanificada: OrdenLabor;

    beforeEach(() => {
        ejecucionRepo = new RepositorioEjecucionesLaborEnMemoria();
        ordenRepo = new RepositorioOrdenesLaborEnMemoria();

        const tipoLabor = TipoLabor.crear({
            id: tipoLaborId,
            empresaId,
            codigo: new CodigoTipoLabor('COSECHA'),
            nombre: new NombreTipoLabor('Cosecha mecanizada'),
            contextosRequeridos: [TipoContextoRequerido.LOTE],
            magnitudes: [],
        });

        tipoLaborRepoMock = {
            guardar: jest.fn(),
            obtenerPorId: jest.fn().mockResolvedValue(tipoLabor),
            buscarPorCodigo: jest.fn(),
            buscarPorNombre: jest.fn(),
            listar: jest.fn().mockResolvedValue({ elementos: [tipoLabor], total: 1, limite: 20, desplazamiento: 0 }),
        };

        campaniasMock = {
            obtenerCampaniasActivas: jest
                .fn()
                .mockResolvedValue([
                    { id: campaniaId, nombre: 'Campania 2026', fechaInicio: new Date('2026-01-01'), lotesIds: [loteId] },
                ]),
            obtenerCampaniaPorId: jest.fn().mockResolvedValue({
                id: campaniaId,
                nombre: 'Campania 2026',
                fechaInicio: new Date('2026-01-01'),
                lotesIds: [loteId],
            }),
        };

        territorioMock = {
            obtenerLote: jest.fn().mockResolvedValue({ id: loteId, chacraId, nombre: 'Lote 1', activo: true }),
            validarLoteActivo: jest.fn().mockResolvedValue(true),
            validarChacraAsignada: jest.fn().mockResolvedValue(true),
        };

        personalMock = {
            validarEmpleadoActivo: jest.fn().mockResolvedValue(true),
            validarCuadrillaActiva: jest.fn().mockResolvedValue(true),
        };

        empresaMock = {
            resolverPorId: jest.fn().mockResolvedValue({ id: empresaId, alias: 'agro-sur', estado: 'ACTIVA' }),
            resolverPorAlias: jest.fn(),
        };

        resolvedorCampania = new ResolvedorCampaniaLabor();

        ordenPlanificada = OrdenLabor.crear({
            id: ordenId,
            empresaId,
            campaniaId,
            tipoLaborId,
            chacraId,
            loteId,
            inicioPrevisto: new Date(fechaInicio),
            creadaPorCuentaId: contextoAdmin.actorId,
        });
        ordenPlanificada.planificar();
        void ordenRepo.guardar(ordenPlanificada);

        iniciarCasoUso = new IniciarEjecucionLaborCasoUso(
            ejecucionRepo,
            ordenRepo,
            tipoLaborRepoMock,
            campaniasMock,
            territorioMock,
            empresaMock,
            resolvedorCampania,
        );

        registrarPartCasoUso = new RegistrarParticipacionLaborCasoUso(ejecucionRepo, personalMock, territorioMock, empresaMock);

        declararConsumosCasoUso = new DeclararConsumosYEvidenciasCasoUso(ejecucionRepo, territorioMock, empresaMock);

        cambiarEstadoCasoUso = new CambiarEstadoOperativoEjecucionCasoUso(ejecucionRepo, territorioMock, empresaMock);

        consultarCasoUso = new ConsultarEjecucionLaborCasoUso(ejecucionRepo, territorioMock, empresaMock);

        listarCasoUso = new ListarEjecucionesLaborCasoUso(ejecucionRepo, empresaMock);
    });

    describe('Rule: LAB-UC-005 Crear e iniciar ejecución de Labor', () => {
        it('Scenario: Iniciar ejecución desde una Orden PLANIFICADA y verificar transición a EN_EJECUCION (@AC-01)', async () => {
            const ejecucionDto = await iniciarCasoUso.ejecutar(
                {
                    ordenLaborId: ordenId,
                    inicioReal: fechaInicio,
                },
                contextoAdmin,
            );

            expect(ejecucionDto.id).toBeDefined();
            expect(ejecucionDto.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
            expect(ejecucionDto.ordenLaborId).toBe(ordenId);

            // Verificar que la orden cambió a EN_EJECUCION
            const ordenModificada = await ordenRepo.obtenerPorId(empresaId, ordenId);
            expect(ordenModificada?.estado).toBe(EstadoOrdenLabor.EN_EJECUCION);
        });

        it('Scenario: Iniciar ejecución directa sin orden resolviendo campaña con CUL (@AC-02)', async () => {
            const ejecucionDto = await iniciarCasoUso.ejecutar(
                {
                    tipoLaborId,
                    chacraId,
                    loteId,
                    inicioReal: fechaInicio,
                },
                contextoAdmin,
            );

            expect(ejecucionDto.id).toBeDefined();
            expect(ejecucionDto.ordenLaborId).toBeNull();
            expect(ejecucionDto.campaniaId).toBe(campaniaId);
            expect(ejecucionDto.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
        });

        it('Scenario: Denegar inicio si el Capataz no tiene alcance sobre la Chacra informada (@AC-04)', async () => {
            territorioMock.validarChacraAsignada.mockResolvedValueOnce(false);

            await expect(
                iniciarCasoUso.ejecutar(
                    {
                        ordenLaborId: ordenId,
                        inicioReal: fechaInicio,
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorAlcanceTerritorialDenegado);
        });
    });

    describe('Rule: LAB-UC-006 Registrar participación real de empleados', () => {
        let ejecucionId: string;

        beforeEach(async () => {
            const res = await iniciarCasoUso.ejecutar({ ordenLaborId: ordenId, inicioReal: fechaInicio }, contextoAdmin);
            ejecucionId = res.id;
        });

        it('Scenario: Registrar empleados con horas e intervalos reales (@AC-01)', async () => {
            const res = await registrarPartCasoUso.ejecutar(
                ejecucionId,
                {
                    participaciones: [
                        {
                            empleadoId,
                            porcentajeOperativo: 100,
                            intervalos: [
                                {
                                    inicio: '2026-11-25T08:00:00.000Z',
                                    fin: '2026-11-25T12:00:00.000Z',
                                },
                            ],
                        },
                    ],
                },
                contextoAdmin,
            );

            expect(res.versionActiva.participaciones).toHaveLength(1);
            expect(res.versionActiva.participaciones[0].empleadoId).toBe(empleadoId);
            expect(res.versionActiva.participaciones[0].intervalos).toHaveLength(1);
        });

        it('Scenario: Rechazar superposición de intervalos para un mismo empleado (LAB-BR-013 / @AC-02)', async () => {
            await expect(
                registrarPartCasoUso.ejecutar(
                    ejecucionId,
                    {
                        participaciones: [
                            {
                                empleadoId,
                                porcentajeOperativo: 100,
                                intervalos: [
                                    {
                                        inicio: '2026-11-25T08:00:00.000Z',
                                        fin: '2026-11-25T12:00:00.000Z',
                                    },
                                    {
                                        inicio: '2026-11-25T10:00:00.000Z',
                                        fin: '2026-11-25T14:00:00.000Z',
                                    },
                                ],
                            },
                        ],
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorIntervaloSuperpuesto);
        });

        it('Scenario: Rechazar porcentajes operativos fuera de rango (LAB-BR-014 / @AC-03)', async () => {
            await expect(
                registrarPartCasoUso.ejecutar(
                    ejecucionId,
                    {
                        participaciones: [
                            {
                                empleadoId,
                                porcentajeOperativo: 120, // Inválido > 100
                                intervalos: [
                                    {
                                        inicio: '2026-11-25T08:00:00.000Z',
                                        fin: '2026-11-25T12:00:00.000Z',
                                    },
                                ],
                            },
                        ],
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorPorcentajeInvalido);
        });

        it('Scenario: Rechazar presencia de remuneraciones o datos monetarios en Labores (LAB-BR-016 / LAB-BR-017 / @AC-04)', async () => {
            const participacionConTarifa: unknown = {
                empleadoId,
                tarifa: 1500, // Prohibido
                intervalos: [
                    {
                        inicio: '2026-11-25T08:00:00.000Z',
                        fin: '2026-11-25T12:00:00.000Z',
                    },
                ],
            };

            await expect(
                registrarPartCasoUso.ejecutar(
                    ejecucionId,
                    {
                        participaciones: [participacionConTarifa as any],
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorRemuneracionFueraDeModulo);
        });
    });

    describe('Rule: LAB-UC-007 Registrar consumos de insumos y evidencias', () => {
        let ejecucionId: string;

        beforeEach(async () => {
            const res = await iniciarCasoUso.ejecutar({ ordenLaborId: ordenId, inicioReal: fechaInicio }, contextoAdmin);
            ejecucionId = res.id;
        });

        it('Scenario: Registrar consumos válidos con cantidad positiva y almacén (@AC-01)', async () => {
            const res = await declararConsumosCasoUso.ejecutar(
                ejecucionId,
                {
                    consumos: [
                        {
                            articuloId: '018f3a2b-8c6e-7000-8000-000000000030',
                            almacenId: '018f3a2b-8c6e-7000-8000-000000000031',
                            cantidad: 25.5,
                            unidadId: '018f3a2b-8c6e-7000-8000-000000000032',
                        },
                    ],
                },
                contextoAdmin,
            );

            expect(res.versionActiva.consumos).toHaveLength(1);
            expect(res.versionActiva.consumos[0].cantidad).toBe(25.5);
        });

        it('Scenario: Rechazar consumo con cantidad menor o igual a cero (@AC-02)', async () => {
            await expect(
                declararConsumosCasoUso.ejecutar(
                    ejecucionId,
                    {
                        consumos: [
                            {
                                articuloId: '018f3a2b-8c6e-7000-8000-000000000030',
                                almacenId: '018f3a2b-8c6e-7000-8000-000000000031',
                                cantidad: 0,
                                unidadId: '018f3a2b-8c6e-7000-8000-000000000032',
                            },
                        ],
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorConsumoInvalido);
        });

        it('Scenario: Incorporar evidencias fotográficas a la ejecución (@AC-03)', async () => {
            const res = await declararConsumosCasoUso.ejecutar(
                ejecucionId,
                {
                    consumos: [],
                    evidencias: [
                        {
                            archivoId: '018f3a2b-8c6e-7000-8000-000000000040',
                            tipo: TipoEvidenciaLabor.IMAGEN,
                            descripcion: 'Foto del avance',
                        },
                    ],
                },
                contextoAdmin,
            );

            expect(res.id).toBe(ejecucionId);
            const ejecucionGuardada = await ejecucionRepo.obtenerPorId(empresaId, ejecucionId);
            expect(ejecucionGuardada?.evidencias).toHaveLength(1);
        });
    });

    describe('Rule: LAB-UC-008 Cambiar estado operativo de la ejecución', () => {
        let ejecucionId: string;

        beforeEach(async () => {
            const res = await iniciarCasoUso.ejecutar({ ordenLaborId: ordenId, inicioReal: fechaInicio }, contextoAdmin);
            ejecucionId = res.id;
        });

        it('Scenario: Pausar una ejecución EN_CURSO (@AC-01)', async () => {
            const res = await cambiarEstadoCasoUso.pausar(ejecucionId, { motivo: 'Lluvia intensa' }, contextoAdmin);
            expect(res.estado).toBe(EstadoEjecucionLabor.PAUSADA);
        });

        it('Scenario: Reanudar una ejecución PAUSADA (@AC-02)', async () => {
            await cambiarEstadoCasoUso.pausar(ejecucionId, { motivo: 'Lluvia' }, contextoAdmin);
            const res = await cambiarEstadoCasoUso.reanudar(ejecucionId, contextoAdmin);
            expect(res.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
        });

        it('Scenario: Finalizar una ejecución con fecha y hora real (@AC-03)', async () => {
            const res = await cambiarEstadoCasoUso.finalizar(ejecucionId, { finReal: '2026-11-25T18:00:00.000Z' }, contextoAdmin);
            expect(res.estado).toBe(EstadoEjecucionLabor.FINALIZADA);
        });

        it('Scenario: Cancelar una ejecución con motivo obligatorio (@AC-04)', async () => {
            const res = await cambiarEstadoCasoUso.cancelar(
                ejecucionId,
                { motivoCancelacion: 'Imposibilidad climática total' },
                contextoAdmin,
            );
            expect(res.estado).toBe(EstadoEjecucionLabor.CANCELADA);
            expect(res.motivoCancelacion).toBe('Imposibilidad climática total');
        });

        it('Scenario: Rechazar cancelación sin motivo explicativo (@AC-05)', async () => {
            await expect(cambiarEstadoCasoUso.cancelar(ejecucionId, { motivoCancelacion: '' }, contextoAdmin)).rejects.toThrow(
                ErrorCancelacionInvalida,
            );
        });
    });

    describe('Rule: Consultas y listados de ejecuciones', () => {
        let ejecucionId: string;

        beforeEach(async () => {
            const res = await iniciarCasoUso.ejecutar({ ordenLaborId: ordenId, inicioReal: fechaInicio }, contextoAdmin);
            ejecucionId = res.id;
        });

        it('Scenario: Consultar una ejecución existente', async () => {
            const ejecucion = await consultarCasoUso.ejecutar(ejecucionId, contextoAdmin);
            expect(ejecucion.id).toBe(ejecucionId);
            expect(ejecucion.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
        });

        it('Scenario: Listar ejecuciones registradas', async () => {
            const listado = await listarCasoUso.ejecutar({ limite: 10 }, contextoAdmin);
            expect(listado.total).toBe(1);
            expect(listado.elementos).toHaveLength(1);
        });
    });
});
