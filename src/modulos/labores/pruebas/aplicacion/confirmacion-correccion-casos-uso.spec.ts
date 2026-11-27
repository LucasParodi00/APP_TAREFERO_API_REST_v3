import { ConfirmarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/confirmar-ejecucion-labor.caso-uso';
import { PrepararCorreccionEjecucionCasoUso } from '../../aplicacion/casos-uso/preparar-correccion-ejecucion.caso-uso';
import { ModificarVersionEnPreparacionCasoUso } from '../../aplicacion/casos-uso/modificar-version-en-preparacion.caso-uso';
import { ConfirmarCorreccionEjecucionCasoUso } from '../../aplicacion/casos-uso/confirmar-correccion-ejecucion.caso-uso';
import { AnularEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/anular-ejecucion-labor.caso-uso';
import { EjecucionLaborRepositorioPuerto } from '../../aplicacion/puertos/ejecucion-labor-repositorio.puerto';
import { ProveedorInventarioPuerto } from '../../aplicacion/puertos/proveedor-inventario.puerto';
import { ProveedorPersonalPuerto } from '../../aplicacion/puertos/proveedor-personal.puerto';
import { ResolvedorEmpresaPublico } from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { EjecucionLabor } from '../../dominio/entidades/ejecucion-labor.entidad';
import { ConsumoLabor } from '../../dominio/entidades/consumo-labor.entidad';
import { EstadoEjecucionLabor, EstadoConsumoLabor, EstadoVersionEjecucion } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorConfirmacionInvalida,
    ErrorCorreccionInvalida,
    ErrorAnulacionInvalida,
    ErrorRemuneracionFueraDeModulo,
} from '../../dominio/errores/errores-labores';
import { ContextoSolicitud } from '../../../../comun/aplicacion';

describe('T04 - Casos de uso de Confirmación y Corrección (LAB-UC-009 y LAB-UC-010)', () => {
    let ejecucionRepoMock: jest.Mocked<EjecucionLaborRepositorioPuerto>;
    let inventarioMock: jest.Mocked<ProveedorInventarioPuerto>;
    let personalMock: jest.Mocked<ProveedorPersonalPuerto>;
    let empresaMock: jest.Mocked<ResolvedorEmpresaPublico>;

    let ucConfirmar: ConfirmarEjecucionLaborCasoUso;
    let ucPrepararCorreccion: PrepararCorreccionEjecucionCasoUso;
    let ucModificarVersion: ModificarVersionEnPreparacionCasoUso;
    let ucConfirmarCorreccion: ConfirmarCorreccionEjecucionCasoUso;
    let ucAnular: AnularEjecucionLaborCasoUso;

    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const ejecucionId = '018f3a2b-8c6e-7000-8000-000000000010';
    const adminActorId = '018f3a2b-8c6e-7000-8000-000000000099';
    const capatazActorId = '018f3a2b-8c6e-7000-8000-000000000088';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: adminActorId,
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['LAB-UC-009', 'LAB-UC-010'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-capataz',
        actorId: capatazActorId,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['LAB-UC-005', 'LAB-UC-006', 'LAB-UC-007', 'LAB-UC-008'],
    };

    beforeEach(() => {
        ejecucionRepoMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn(),
            listar: jest.fn(),
        } as any;

        inventarioMock = {
            confirmarConsumos: jest.fn().mockImplementation(async (_, __, consumos) => {
                return consumos.map((c: any) => ({
                    consumoId: c.consumoId,
                    aprobado: true,
                }));
            }),
        };

        personalMock = {
            validarEmpleadoActivo: jest.fn().mockResolvedValue(true),
            validarCuadrillaActiva: jest.fn().mockResolvedValue(true),
        };

        empresaMock = {
            resolverPorId: jest.fn().mockResolvedValue({ id: empresaId, estado: 'ACTIVA' } as any),
            resolverPorAlias: jest.fn().mockResolvedValue(null),
        };

        ucConfirmar = new ConfirmarEjecucionLaborCasoUso(ejecucionRepoMock, inventarioMock, empresaMock);
        ucPrepararCorreccion = new PrepararCorreccionEjecucionCasoUso(ejecucionRepoMock, empresaMock);
        ucModificarVersion = new ModificarVersionEnPreparacionCasoUso(ejecucionRepoMock, personalMock, empresaMock);
        ucConfirmarCorreccion = new ConfirmarCorreccionEjecucionCasoUso(ejecucionRepoMock, inventarioMock, empresaMock);
        ucAnular = new AnularEjecucionLaborCasoUso(ejecucionRepoMock, empresaMock);
    });

    const crearEjecucionTest = (estado: EstadoEjecucionLabor = EstadoEjecucionLabor.FINALIZADA) => {
        const ejecucion = EjecucionLabor.crear({
            id: ejecucionId,
            empresaId,
            campaniaId: '018f3a2b-8c6e-7000-8000-000000000002',
            tipoLaborId: '018f3a2b-8c6e-7000-8000-000000000003',
            inicioReal: new Date('2026-11-20T08:00:00Z'),
            creadaPorCuentaId: adminActorId,
        });

        if (estado === EstadoEjecucionLabor.FINALIZADA) {
            ejecucion.finalizar(adminActorId, new Date('2026-11-20T17:00:00Z'));
        }
        return ejecucion;
    };

    describe('ConfirmarEjecucionLaborCasoUso (LAB-UC-009)', () => {
        it('debe denegar el acceso a un Capataz (LAB-DEP-008)', async () => {
            await expect(ucConfirmar.ejecutar(ejecucionId, contextoCapataz)).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe rechazar la confirmación si la ejecución está en estado EN_CURSO', async () => {
            const ejecucion = crearEjecucionTest(EstadoEjecucionLabor.EN_CURSO);
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);

            await expect(ucConfirmar.ejecutar(ejecucionId, contextoAdmin)).rejects.toThrow(ErrorConfirmacionInvalida);
        });

        it('debe confirmar exitosamente y notificar a Inventario', async () => {
            const ejecucion = crearEjecucionTest(EstadoEjecucionLabor.FINALIZADA);
            const consumo = ConsumoLabor.crear({
                empresaId,
                articuloId: '018f3a2b-8c6e-7000-8000-000000000040',
                almacenId: '018f3a2b-8c6e-7000-8000-000000000041',
                cantidad: 50,
                unidadId: '018f3a2b-8c6e-7000-8000-000000000042',
            });
            ejecucion.agregarConsumos([consumo]);
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);

            const res = await ucConfirmar.ejecutar(ejecucionId, contextoAdmin);

            expect(res.estado).toBe(EstadoEjecucionLabor.CONFIRMADA);
            expect(res.versionActiva.estado).toBe(EstadoVersionEjecucion.CONFIRMADA);
            expect(inventarioMock.confirmarConsumos).toHaveBeenCalled();
            expect(res.versionActiva.consumos[0].estado).toBe(EstadoConsumoLabor.CONFIRMADO);
            expect(ejecucionRepoMock.guardar).toHaveBeenCalled();
        });

        it('debe confirmar registrando rechazo parcial si Inventario rechaza insumos (LAB-BR-022 / LAB-UC-009/A1)', async () => {
            const ejecucion = crearEjecucionTest(EstadoEjecucionLabor.FINALIZADA);
            const consumo = ConsumoLabor.crear({
                empresaId,
                articuloId: '018f3a2b-8c6e-7000-8000-000000000040',
                almacenId: '018f3a2b-8c6e-7000-8000-000000000041',
                cantidad: 150,
                unidadId: '018f3a2b-8c6e-7000-8000-000000000042',
            });
            ejecucion.agregarConsumos([consumo]);
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);

            inventarioMock.confirmarConsumos.mockResolvedValueOnce([
                {
                    consumoId: consumo.id,
                    aprobado: false,
                    motivoRechazo: 'Stock insuficiente en almacén central',
                },
            ]);

            const res = await ucConfirmar.ejecutar(ejecucionId, contextoAdmin);

            expect(res.estado).toBe(EstadoEjecucionLabor.CONFIRMADA);
            expect(res.versionActiva.consumos[0].estado).toBe(EstadoConsumoLabor.RECHAZADO);
            expect(res.versionActiva.consumos[0].motivoRechazo).toBe('Stock insuficiente en almacén central');
        });
    });

    describe('Preparar y Modificar Corrección (LAB-UC-010)', () => {
        it('debe rechazar la corrección si no está CONFIRMADA', async () => {
            const ejecucion = crearEjecucionTest(EstadoEjecucionLabor.FINALIZADA);
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);

            await expect(
                ucPrepararCorreccion.ejecutar(ejecucionId, { motivo: 'Corrección de horas operativas' }, contextoAdmin),
            ).rejects.toThrow(ErrorCorreccionInvalida);
        });

        it('debe preparar una corrección y permitir modificar participaciones y consumos en versión EN_PREPARACION', async () => {
            const ejecucion = crearEjecucionTest(EstadoEjecucionLabor.FINALIZADA);
            ejecucion.confirmar(adminActorId);
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);

            const resPrep = await ucPrepararCorreccion.ejecutar(
                ejecucionId,
                { motivo: 'Se detectó error en cantidad de fertilizante' },
                contextoAdmin,
            );

            expect(resPrep.versionEnPreparacion).toBeDefined();
            expect(resPrep.versionEnPreparacion?.numeroVersion).toBe(2);
            expect(resPrep.versionEnPreparacion?.estado).toBe(EstadoVersionEjecucion.EN_PREPARACION);

            // Modificar versión en preparación
            const resMod = await ucModificarVersion.ejecutar(
                ejecucionId,
                {
                    notas: 'Notas corregidas por auditoría',
                    consumos: [
                        {
                            articuloId: '018f3a2b-8c6e-7000-8000-000000000040',
                            almacenId: '018f3a2b-8c6e-7000-8000-000000000041',
                            cantidad: 80,
                            unidadId: '018f3a2b-8c6e-7000-8000-000000000042',
                        },
                    ],
                },
                contextoAdmin,
            );

            expect(resMod.versionEnPreparacion?.notas).toBe('Notas corregidas por auditoría');
            expect(resMod.versionEnPreparacion?.consumos.length).toBe(1);
            expect(resMod.versionEnPreparacion?.consumos[0].cantidad).toBe(80);
        });

        it('debe rechazar remuneraciones en la modificación de participaciones (LAB-BR-016)', async () => {
            const ejecucion = crearEjecucionTest(EstadoEjecucionLabor.FINALIZADA);
            ejecucion.confirmar(adminActorId);
            ejecucion.prepararCorreccion(adminActorId, { valor: 'Motivo válido de prueba' } as any);
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);

            await expect(
                ucModificarVersion.ejecutar(
                    ejecucionId,
                    {
                        participaciones: [
                            {
                                empleadoId: '018f3a2b-8c6e-7000-8000-000000000020',
                                tarifa: 1500, // Prohibido
                                intervalos: [],
                            } as any,
                        ],
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorRemuneracionFueraDeModulo);
        });

        it('debe confirmar la corrección sustituyendo atómicamente la versión anterior (LAB-BR-025)', async () => {
            const ejecucion = crearEjecucionTest(EstadoEjecucionLabor.FINALIZADA);
            ejecucion.confirmar(adminActorId);
            ejecucion.prepararCorreccion(adminActorId, { valor: 'Motivo de corrección válido' } as any);
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);

            const res = await ucConfirmarCorreccion.ejecutar(ejecucionId, contextoAdmin);

            expect(res.versionActiva.numeroVersion).toBe(2);
            expect(res.versionActiva.estado).toBe(EstadoVersionEjecucion.CONFIRMADA);
            expect(res.versionEnPreparacion).toBeNull();
            expect(res.versiones?.find((v) => v.numeroVersion === 1)?.estado).toBe(EstadoVersionEjecucion.SUSTITUIDA);
        });
    });

    describe('AnularEjecucionLaborCasoUso (LAB-UC-010 / LAB-BR-026)', () => {
        it('debe bloquear anulación por usuarios sin rol Administrador', async () => {
            await expect(
                ucAnular.ejecutar(ejecucionId, { motivoAnulacion: 'Labor registrada por error' }, contextoCapataz),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe rechazar anulación si la ejecución no está CONFIRMADA', async () => {
            const ejecucion = crearEjecucionTest(EstadoEjecucionLabor.FINALIZADA);
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);

            await expect(
                ucAnular.ejecutar(ejecucionId, { motivoAnulacion: 'Labor registrada por error' }, contextoAdmin),
            ).rejects.toThrow(ErrorAnulacionInvalida);
        });

        it('debe anular exitosamente una ejecución CONFIRMADA con motivo trazable', async () => {
            const ejecucion = crearEjecucionTest(EstadoEjecucionLabor.FINALIZADA);
            ejecucion.confirmar(adminActorId);
            ejecucionRepoMock.obtenerPorId.mockResolvedValue(ejecucion);

            const res = await ucAnular.ejecutar(
                ejecucionId,
                { motivoAnulacion: 'Lote erróneo informado por capatacía general' },
                contextoAdmin,
            );

            expect(res.estado).toBe(EstadoEjecucionLabor.ANULADA);
            expect(res.motivoAnulacion).toBe('Lote erróneo informado por capatacía general');
            expect(res.versionActiva.estado).toBe(EstadoVersionEjecucion.ANULADA);
            expect(ejecucionRepoMock.guardar).toHaveBeenCalled();
        });
    });
});
