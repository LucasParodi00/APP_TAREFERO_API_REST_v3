import { CrearOrdenLaborCasoUso } from '../../aplicacion/casos-uso/crear-orden-labor.caso-uso';
import { PlanificarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/planificar-orden-labor.caso-uso';
import { ModificarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/modificar-orden-labor.caso-uso';
import { CompletarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/completar-orden-labor.caso-uso';
import { CancelarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/cancelar-orden-labor.caso-uso';
import { ConsultarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/consultar-orden-labor.caso-uso';
import { ListarOrdenesLaborCasoUso } from '../../aplicacion/casos-uso/listar-ordenes-labor.caso-uso';
import { OrdenLaborRepositorioPuerto } from '../../aplicacion/puertos/orden-labor-repositorio.puerto';
import { TipoLaborRepositorioPuerto } from '../../aplicacion/puertos/tipo-labor-repositorio.puerto';
import { ProveedorCampaniasPuerto } from '../../aplicacion/puertos/proveedor-campanias.puerto';
import { ProveedorTerritorioPuerto } from '../../aplicacion/puertos/proveedor-territorio.puerto';
import { ProveedorPersonalPuerto } from '../../aplicacion/puertos/proveedor-personal.puerto';
import { ProveedorObservacionesPuerto } from '../../aplicacion/puertos/proveedor-observaciones.puerto';
import { ResolvedorEmpresaPublico } from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { ResolvedorCampaniaLabor } from '../../dominio/servicios/resolvedor-campania-labor.servicio';
import { OrdenLabor } from '../../dominio/entidades/orden-labor.entidad';
import { TipoLabor } from '../../dominio/entidades/tipo-labor.entidad';
import { CodigoTipoLabor } from '../../dominio/objetos-valor/codigo-tipo-labor.vo';
import { NombreTipoLabor } from '../../dominio/objetos-valor/nombre-tipo-labor.vo';
import {
    EstadoOrdenLabor,
    EstadoTipoLabor,
    PrioridadOrdenLabor,
    TipoAsignacionOrden,
    TipoContextoRequerido,
} from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorAlcanceTerritorialDenegado,
    ErrorCampaniaNoResuelta,
    ErrorCampaniaAmbigua,
    ErrorLoteInactivo,
    ErrorOrdenNoEncontrada,
    ErrorTransicionOrdenInvalida,
    ErrorCancelacionInvalida,
    ErrorTipoLaborNoEncontrado,
} from '../../dominio/errores/errores-labores';
import { ContextoSolicitud } from '../../../../comun/aplicacion';

describe('T05 - Casos de uso de Órdenes de Labor (LAB-UC-003, LAB-UC-004)', () => {
    let ordenRepoMock: jest.Mocked<OrdenLaborRepositorioPuerto>;
    let tipoLaborRepoMock: jest.Mocked<TipoLaborRepositorioPuerto>;
    let campaniasMock: jest.Mocked<ProveedorCampaniasPuerto>;
    let territorioMock: jest.Mocked<ProveedorTerritorioPuerto>;
    let personalMock: jest.Mocked<ProveedorPersonalPuerto>;
    let observacionesMock: jest.Mocked<ProveedorObservacionesPuerto>;
    let empresaMock: jest.Mocked<ResolvedorEmpresaPublico>;
    let resolvedorCampania: ResolvedorCampaniaLabor;

    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const campaniaId = '018f3a2b-8c6e-7000-8000-000000000002';
    const tipoLaborId = '018f3a2b-8c6e-7000-8000-000000000003';
    const chacraId = '018f3a2b-8c6e-7000-8000-000000000010';
    const loteId = '018f3a2b-8c6e-7000-8000-000000000011';
    const empleadoId = '018f3a2b-8c6e-7000-8000-000000000020';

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

    const fechaInicio = new Date('2026-11-25T10:00:00Z');

    let tipoLaborActivo: TipoLabor;

    beforeEach(() => {
        tipoLaborActivo = TipoLabor.crear({
            id: tipoLaborId,
            empresaId,
            codigo: new CodigoTipoLabor('COSECHA'),
            nombre: new NombreTipoLabor('Cosecha general'),
            contextosRequeridos: [TipoContextoRequerido.LOTE],
            magnitudes: [],
        });

        ordenRepoMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn().mockResolvedValue(null),
            listar: jest.fn().mockResolvedValue({ elementos: [], total: 0, limite: 20, desplazamiento: 0 }),
        };

        tipoLaborRepoMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn().mockImplementation((_eId, id) => {
                if (id === tipoLaborId) return Promise.resolve(tipoLaborActivo);
                return Promise.resolve(null);
            }),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            buscarPorNombre: jest.fn().mockResolvedValue(null),
            listar: jest.fn().mockResolvedValue({ elementos: [tipoLaborActivo], total: 1, limite: 20, desplazamiento: 0 }),
        };

        campaniasMock = {
            obtenerCampaniasActivas: jest.fn().mockResolvedValue([
                {
                    id: campaniaId,
                    nombre: 'Campaña 2026/2027',
                    fechaInicio: new Date('2026-01-01'),
                    fechaFin: new Date('2026-12-31'),
                    lotesIds: [loteId],
                },
            ]),
            obtenerCampaniaPorId: jest.fn().mockImplementation((_eId, id) => {
                if (id === campaniaId) {
                    return Promise.resolve({
                        id,
                        nombre: 'Campaña 2026/2027',
                        fechaInicio: new Date('2026-01-01'),
                        fechaFin: new Date('2026-12-31'),
                        lotesIds: [loteId],
                    });
                }
                return Promise.resolve(null);
            }),
        };

        territorioMock = {
            obtenerLote: jest.fn().mockResolvedValue({
                id: loteId,
                chacraId,
                nombre: 'Lote 1',
                activo: true,
            }),
            validarLoteActivo: jest.fn().mockResolvedValue(true),
            validarChacraAsignada: jest.fn().mockResolvedValue(true),
        };

        personalMock = {
            validarEmpleadoActivo: jest.fn().mockResolvedValue(true),
            validarCuadrillaActiva: jest.fn().mockResolvedValue(true),
        };

        observacionesMock = {
            obtenerObservacion: jest.fn().mockResolvedValue(null),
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

    describe('CrearOrdenLaborCasoUso', () => {
        let casoUso: CrearOrdenLaborCasoUso;

        beforeEach(() => {
            casoUso = new CrearOrdenLaborCasoUso(
                ordenRepoMock,
                tipoLaborRepoMock,
                campaniasMock,
                territorioMock,
                personalMock,
                observacionesMock,
                empresaMock,
                resolvedorCampania,
            );
        });

        it('debe denegar acceso a rol no autorizado', async () => {
            await expect(
                casoUso.ejecutar(
                    {
                        tipoLaborId,
                        inicioPrevisto: fechaInicio.toISOString(),
                    },
                    contextoOperario,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe denegar al Capataz si la Chacra no le está asignada (LAB-BR-030)', async () => {
            territorioMock.validarChacraAsignada.mockResolvedValueOnce(false);

            await expect(
                casoUso.ejecutar(
                    {
                        tipoLaborId,
                        chacraId,
                        loteId,
                        inicioPrevisto: fechaInicio.toISOString(),
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorAlcanceTerritorialDenegado);
        });

        it('debe rechazar si el Lote está INACTIVO (LAB-BR-031)', async () => {
            territorioMock.validarLoteActivo.mockResolvedValueOnce(false);

            await expect(
                casoUso.ejecutar(
                    {
                        tipoLaborId,
                        chacraId,
                        loteId,
                        inicioPrevisto: fechaInicio.toISOString(),
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorLoteInactivo);
        });

        it('debe resolver la Campaña automáticamente y crear la Orden en BORRADOR (LAB-BR-028)', async () => {
            const resultado = await casoUso.ejecutar(
                {
                    tipoLaborId,
                    chacraId,
                    loteId,
                    inicioPrevisto: fechaInicio.toISOString(),
                    planificarInmediatamente: false,
                },
                contextoAdmin,
            );

            expect(resultado.id).toBeDefined();
            expect(resultado.campaniaId).toBe(campaniaId);
            expect(resultado.estado).toBe(EstadoOrdenLabor.BORRADOR);
            expect(ordenRepoMock.guardar).toHaveBeenCalled();
        });

        it('debe planificar inmediatamente si planificarInmediatamente es true (LAB-UC-003 @AC-01)', async () => {
            const resultado = await casoUso.ejecutar(
                {
                    tipoLaborId,
                    chacraId,
                    loteId,
                    inicioPrevisto: fechaInicio.toISOString(),
                    planificarInmediatamente: true,
                },
                contextoAdmin,
            );

            expect(resultado.estado).toBe(EstadoOrdenLabor.PLANIFICADA);
            expect(resultado.version).toBe(2);
        });

        it('debe rechazar con ErrorCampaniaNoResuelta si no hay campañas compatibles', async () => {
            campaniasMock.obtenerCampaniasActivas.mockResolvedValueOnce([]);

            await expect(
                casoUso.ejecutar(
                    {
                        tipoLaborId,
                        chacraId,
                        loteId,
                        inicioPrevisto: fechaInicio.toISOString(),
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorCampaniaNoResuelta);
        });

        it('debe rechazar con ErrorCampaniaAmbigua si hay múltiples campañas compatibles sin desambiguar', async () => {
            campaniasMock.obtenerCampaniasActivas.mockResolvedValueOnce([
                { id: 'camp-1', nombre: 'C1', fechaInicio: new Date('2026-01-01'), lotesIds: [loteId] },
                { id: 'camp-2', nombre: 'C2', fechaInicio: new Date('2026-01-01'), lotesIds: [loteId] },
            ]);

            await expect(
                casoUso.ejecutar(
                    {
                        tipoLaborId,
                        chacraId,
                        loteId,
                        inicioPrevisto: fechaInicio.toISOString(),
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorCampaniaAmbigua);
        });
    });

    describe('PlanificarOrdenLaborCasoUso', () => {
        let casoUso: PlanificarOrdenLaborCasoUso;

        beforeEach(() => {
            casoUso = new PlanificarOrdenLaborCasoUso(ordenRepoMock, territorioMock, empresaMock);
        });

        it('debe planificar una Orden en estado BORRADOR', async () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioPrevisto: fechaInicio,
                creadaPorCuentaId: contextoAdmin.actorId,
            });
            ordenRepoMock.obtenerPorId.mockResolvedValueOnce(orden);

            const res = await casoUso.ejecutar(orden.id, contextoAdmin);
            expect(res.estado).toBe(EstadoOrdenLabor.PLANIFICADA);
            expect(res.version).toBe(2);
        });

        it('debe rechazar planificar si ya está PLANIFICADA', async () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioPrevisto: fechaInicio,
                creadaPorCuentaId: contextoAdmin.actorId,
            });
            orden.planificar();
            ordenRepoMock.obtenerPorId.mockResolvedValueOnce(orden);

            await expect(casoUso.ejecutar(orden.id, contextoAdmin)).rejects.toThrow(ErrorTransicionOrdenInvalida);
        });
    });

    describe('CompletarOrdenLaborCasoUso', () => {
        let casoUso: CompletarOrdenLaborCasoUso;

        beforeEach(() => {
            casoUso = new CompletarOrdenLaborCasoUso(ordenRepoMock, territorioMock, empresaMock);
        });

        it('debe completar una Orden PLANIFICADA (LAB-UC-004 @AC-01)', async () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioPrevisto: fechaInicio,
                creadaPorCuentaId: contextoAdmin.actorId,
            });
            orden.planificar();
            ordenRepoMock.obtenerPorId.mockResolvedValueOnce(orden);

            const res = await casoUso.ejecutar(orden.id, contextoAdmin);
            expect(res.estado).toBe(EstadoOrdenLabor.COMPLETADA);
        });
    });

    describe('CancelarOrdenLaborCasoUso', () => {
        let casoUso: CancelarOrdenLaborCasoUso;

        beforeEach(() => {
            casoUso = new CancelarOrdenLaborCasoUso(ordenRepoMock, territorioMock, empresaMock);
        });

        it('debe cancelar con motivo obligatorio (LAB-UC-004 @AC-02)', async () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioPrevisto: fechaInicio,
                creadaPorCuentaId: contextoAdmin.actorId,
            });
            orden.planificar();
            ordenRepoMock.obtenerPorId.mockResolvedValueOnce(orden);

            const res = await casoUso.ejecutar(orden.id, { motivoCancelacion: 'Lluvias intensas' }, contextoAdmin);
            expect(res.estado).toBe(EstadoOrdenLabor.CANCELADA);
            expect(res.motivoCancelacion).toBe('Lluvias intensas');
        });

        it('debe rechazar cancelación con motivo vacío', async () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioPrevisto: fechaInicio,
                creadaPorCuentaId: contextoAdmin.actorId,
            });
            ordenRepoMock.obtenerPorId.mockResolvedValueOnce(orden);

            await expect(casoUso.ejecutar(orden.id, { motivoCancelacion: '   ' }, contextoAdmin)).rejects.toThrow(
                ErrorCancelacionInvalida,
            );
        });
    });
});
