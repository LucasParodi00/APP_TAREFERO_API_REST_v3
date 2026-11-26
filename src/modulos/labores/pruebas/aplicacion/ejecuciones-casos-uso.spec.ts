import { IniciarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/iniciar-ejecucion-labor.caso-uso';
import { RegistrarParticipacionLaborCasoUso } from '../../aplicacion/casos-uso/registrar-participacion-labor.caso-uso';
import { DeclararConsumosYEvidenciasCasoUso } from '../../aplicacion/casos-uso/declarar-consumos-y-evidencias.caso-uso';
import { CambiarEstadoOperativoEjecucionCasoUso } from '../../aplicacion/casos-uso/cambiar-estado-operativo-ejecucion.caso-uso';
import { ConsultarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/consultar-ejecucion-labor.caso-uso';
import { ListarEjecucionesLaborCasoUso } from '../../aplicacion/casos-uso/listar-ejecuciones-labor.caso-uso';
import { EjecucionLaborRepositorioPuerto } from '../../aplicacion/puertos/ejecucion-labor-repositorio.puerto';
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
import { EstadoEjecucionLabor, EstadoOrdenLabor, TipoContextoRequerido } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorAlcanceTerritorialDenegado,
    ErrorTransicionEjecucionInvalida,
    ErrorCancelacionInvalida,
} from '../../dominio/errores/errores-labores';
import { ContextoSolicitud } from '../../../../comun/aplicacion';

describe('T05 - Casos de uso de Ejecuciones de Labor (LAB-UC-005 a LAB-UC-008)', () => {
    let ejecucionRepoMock: jest.Mocked<EjecucionLaborRepositorioPuerto>;
    let ordenRepoMock: jest.Mocked<OrdenLaborRepositorioPuerto>;
    let tipoLaborRepoMock: jest.Mocked<TipoLaborRepositorioPuerto>;
    let campaniasMock: jest.Mocked<ProveedorCampaniasPuerto>;
    let territorioMock: jest.Mocked<ProveedorTerritorioPuerto>;
    let personalMock: jest.Mocked<ProveedorPersonalPuerto>;
    let empresaMock: jest.Mocked<ResolvedorEmpresaPublico>;
    let resolvedorCampania: ResolvedorCampaniaLabor;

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
        const tipoLaborActivo = TipoLabor.crear({
            id: tipoLaborId,
            empresaId,
            codigo: new CodigoTipoLabor('COSECHA'),
            nombre: new NombreTipoLabor('Cosecha general'),
            contextosRequeridos: [TipoContextoRequerido.LOTE],
            magnitudes: [],
        });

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

        ejecucionRepoMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn().mockResolvedValue(null),
            listar: jest.fn().mockResolvedValue({ elementos: [], total: 0, limite: 20, desplazamiento: 0 }),
        };

        ordenRepoMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn().mockImplementation((_eId, id) => {
                if (id === ordenId) return Promise.resolve(ordenPlanificada);
                return Promise.resolve(null);
            }),
            listar: jest.fn().mockResolvedValue({ elementos: [ordenPlanificada], total: 1, limite: 20, desplazamiento: 0 }),
        };

        tipoLaborRepoMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn().mockResolvedValue(tipoLaborActivo),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            buscarPorNombre: jest.fn().mockResolvedValue(null),
            listar: jest.fn().mockResolvedValue({ elementos: [tipoLaborActivo], total: 1, limite: 20, desplazamiento: 0 }),
        };

        campaniasMock = {
            obtenerCampaniasActivas: jest
                .fn()
                .mockResolvedValue([{ id: campaniaId, nombre: 'C1', fechaInicio: new Date('2026-01-01'), lotesIds: [loteId] }]),
            obtenerCampaniaPorId: jest.fn().mockResolvedValue({
                id: campaniaId,
                nombre: 'C1',
                fechaInicio: new Date('2026-01-01'),
                lotesIds: [loteId],
            }),
        };

        territorioMock = {
            obtenerLote: jest.fn().mockResolvedValue({ id: loteId, chacraId, nombre: 'L1', activo: true }),
            validarLoteActivo: jest.fn().mockResolvedValue(true),
            validarChacraAsignada: jest.fn().mockResolvedValue(true),
        };

        personalMock = {
            validarEmpleadoActivo: jest.fn().mockResolvedValue(true),
            validarCuadrillaActiva: jest.fn().mockResolvedValue(true),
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

        resolvedorCampania = new ResolvedorCampaniaLabor();
    });

    describe('IniciarEjecucionLaborCasoUso', () => {
        let casoUso: IniciarEjecucionLaborCasoUso;

        beforeEach(() => {
            casoUso = new IniciarEjecucionLaborCasoUso(
                ejecucionRepoMock,
                ordenRepoMock,
                tipoLaborRepoMock,
                campaniasMock,
                territorioMock,
                empresaMock,
                resolvedorCampania,
            );
        });

        it('debe iniciar ejecución desde una Orden PLANIFICADA y pasar la Orden a EN_EJECUCION (LAB-UC-005)', async () => {
            const res = await casoUso.ejecutar(
                {
                    ordenLaborId: ordenId,
                    inicioReal: fechaInicio,
                },
                contextoAdmin,
            );

            expect(res.id).toBeDefined();
            expect(res.ordenLaborId).toBe(ordenId);
            expect(res.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
            expect(ordenPlanificada.estado).toBe(EstadoOrdenLabor.EN_EJECUCION);
            expect(ordenRepoMock.guardar).toHaveBeenCalled();
            expect(ejecucionRepoMock.guardar).toHaveBeenCalled();
        });

        it('debe iniciar ejecución directa sin orden resolviendo campaña (LAB-BR-028)', async () => {
            const res = await casoUso.ejecutar(
                {
                    tipoLaborId,
                    chacraId,
                    loteId,
                    inicioReal: fechaInicio,
                },
                contextoAdmin,
            );

            expect(res.id).toBeDefined();
            expect(res.ordenLaborId).toBeNull();
            expect(res.campaniaId).toBe(campaniaId);
            expect(res.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
        });

        it('debe denegar al Capataz si no tiene asignada la Chacra (LAB-BR-030)', async () => {
            territorioMock.validarChacraAsignada.mockResolvedValueOnce(false);

            await expect(
                casoUso.ejecutar(
                    {
                        ordenLaborId: ordenId,
                        inicioReal: fechaInicio,
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorAlcanceTerritorialDenegado);
        });
    });

    describe('CambiarEstadoOperativoEjecucionCasoUso', () => {
        let casoUso: CambiarEstadoOperativoEjecucionCasoUso;
        let ejecucionEnCurso: EjecucionLabor;

        beforeEach(() => {
            casoUso = new CambiarEstadoOperativoEjecucionCasoUso(ejecucionRepoMock, territorioMock, empresaMock);

            ejecucionEnCurso = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId,
                loteId,
                inicioReal: new Date(fechaInicio),
                creadaPorCuentaId: contextoAdmin.actorId,
            });
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucionEnCurso);
        });

        it('debe pausar una ejecución EN_CURSO (LAB-UC-008)', async () => {
            const res = await casoUso.pausar(ejecucionEnCurso.id, { motivo: 'Almuerzo' }, contextoAdmin);
            expect(res.estado).toBe(EstadoEjecucionLabor.PAUSADA);
        });

        it('debe reanudar una ejecución PAUSADA (LAB-UC-008)', async () => {
            ejecucionEnCurso.pausar(contextoAdmin.actorId);
            const res = await casoUso.reanudar(ejecucionEnCurso.id, contextoAdmin);
            expect(res.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
        });

        it('debe finalizar una ejecución (LAB-UC-008)', async () => {
            const res = await casoUso.finalizar(ejecucionEnCurso.id, { finReal: '2026-11-25T17:00:00.000Z' }, contextoAdmin);
            expect(res.estado).toBe(EstadoEjecucionLabor.FINALIZADA);
        });

        it('debe cancelar una ejecución con motivo obligatorio (LAB-UC-008)', async () => {
            const res = await casoUso.cancelar(ejecucionEnCurso.id, { motivoCancelacion: 'Rotura de tractor' }, contextoAdmin);
            expect(res.estado).toBe(EstadoEjecucionLabor.CANCELADA);
            expect(res.motivoCancelacion).toBe('Rotura de tractor');
        });

        it('debe rechazar cancelación sin motivo', async () => {
            await expect(casoUso.cancelar(ejecucionEnCurso.id, { motivoCancelacion: '   ' }, contextoAdmin)).rejects.toThrow(
                ErrorCancelacionInvalida,
            );
        });
    });

    describe('RegistrarParticipacionLaborCasoUso', () => {
        let casoUso: RegistrarParticipacionLaborCasoUso;
        let ejecucion: EjecucionLabor;

        beforeEach(() => {
            casoUso = new RegistrarParticipacionLaborCasoUso(ejecucionRepoMock, personalMock, territorioMock, empresaMock);

            ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioReal: new Date(fechaInicio),
                creadaPorCuentaId: contextoAdmin.actorId,
            });
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);
        });

        it('debe registrar participantes e intervalos reales (LAB-UC-006)', async () => {
            const res = await casoUso.ejecutar(
                ejecucion.id,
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
    });

    describe('DeclararConsumosYEvidenciasCasoUso', () => {
        let casoUso: DeclararConsumosYEvidenciasCasoUso;
        let ejecucion: EjecucionLabor;

        beforeEach(() => {
            casoUso = new DeclararConsumosYEvidenciasCasoUso(ejecucionRepoMock, territorioMock, empresaMock);

            ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioReal: new Date(fechaInicio),
                creadaPorCuentaId: contextoAdmin.actorId,
            });
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);
        });

        it('debe registrar consumos de insumos (LAB-UC-007)', async () => {
            const res = await casoUso.ejecutar(
                ejecucion.id,
                {
                    consumos: [
                        {
                            articuloId: '018f3a2b-8c6e-7000-8000-000000000030',
                            almacenId: '018f3a2b-8c6e-7000-8000-000000000031',
                            cantidad: 15.5,
                            unidadId: '018f3a2b-8c6e-7000-8000-000000000032',
                        },
                    ],
                },
                contextoAdmin,
            );

            expect(res.versionActiva.consumos).toHaveLength(1);
            expect(res.versionActiva.consumos[0].cantidad).toBe(15.5);
            expect(ejecucionRepoMock.guardar).toHaveBeenCalled();
        });
    });

    describe('ConsultarEjecucionLaborCasoUso', () => {
        let casoUso: ConsultarEjecucionLaborCasoUso;
        let ejecucion: EjecucionLabor;

        beforeEach(() => {
            casoUso = new ConsultarEjecucionLaborCasoUso(ejecucionRepoMock, territorioMock, empresaMock);

            ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioReal: new Date(fechaInicio),
                creadaPorCuentaId: contextoAdmin.actorId,
            });
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);
        });

        it('debe retornar los datos de la ejecución consultada', async () => {
            const res = await casoUso.ejecutar(ejecucion.id, contextoAdmin);
            expect(res.id).toBe(ejecucion.id);
            expect(res.empresaId).toBe(empresaId);
            expect(res.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
        });
    });

    describe('ListarEjecucionesLaborCasoUso', () => {
        let casoUso: ListarEjecucionesLaborCasoUso;
        let ejecucion: EjecucionLabor;

        beforeEach(() => {
            casoUso = new ListarEjecucionesLaborCasoUso(ejecucionRepoMock, empresaMock);

            ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioReal: new Date(fechaInicio),
                creadaPorCuentaId: contextoAdmin.actorId,
            });
            ejecucionRepoMock.listar.mockResolvedValue({
                elementos: [ejecucion],
                total: 1,
                limite: 20,
                desplazamiento: 0,
            });
        });

        it('debe listar ejecuciones paginadas', async () => {
            const res = await casoUso.ejecutar({ limite: 20, desplazamiento: 0 }, contextoAdmin);
            expect(res.total).toBe(1);
            expect(res.elementos).toHaveLength(1);
            expect(res.elementos[0].id).toBe(ejecucion.id);
        });
    });
});
