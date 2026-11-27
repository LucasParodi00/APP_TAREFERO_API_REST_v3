import { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    IniciarEjecucionLaborCasoUso,
    DeclararConsumosYEvidenciasCasoUso,
    CambiarEstadoOperativoEjecucionCasoUso,
    ConfirmarEjecucionLaborCasoUso,
    PrepararCorreccionEjecucionCasoUso,
    ModificarVersionEnPreparacionCasoUso,
    ConfirmarCorreccionEjecucionCasoUso,
    AnularEjecucionLaborCasoUso,
    ConsultarEjecucionLaborCasoUso,
} from '../../aplicacion/casos-uso';
import {
    EjecucionLaborRepositorioPuerto,
    FiltroListarEjecucionesLabor,
    ResultadoPaginadoEjecucionesLabor,
} from '../../aplicacion/puertos/ejecucion-labor-repositorio.puerto';
import {
    ProveedorInventarioPuerto,
    ItemConsumoInventarioDto,
    ResultadoProcesamientoConsumoDto,
} from '../../aplicacion/puertos/proveedor-inventario.puerto';
import { ProveedorPersonalPuerto } from '../../aplicacion/puertos/proveedor-personal.puerto';
import { ProveedorTerritorioPuerto } from '../../aplicacion/puertos/proveedor-territorio.puerto';
import { ResolvedorEmpresaPublico } from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { EjecucionLabor } from '../../dominio/entidades/ejecucion-labor.entidad';
import { EstadoEjecucionLabor, EstadoConsumoLabor, EstadoVersionEjecucion } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorConfirmacionInvalida,
    ErrorCorreccionInvalida,
    ErrorAnulacionInvalida,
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
        const limite = filtro?.limite ?? 20;
        const desplazamiento = filtro?.desplazamiento ?? 0;
        return Promise.resolve({
            elementos: items.slice(desplazamiento, desplazamiento + limite),
            total: items.length,
            limite,
            desplazamiento,
        });
    }

    contar(empresaId: string, filtro?: FiltroListarEjecucionesLabor): Promise<number> {
        let items = Array.from(this.ejecuciones.values()).filter((e) => e.empresaId === empresaId);
        if (filtro?.campaniaId) items = items.filter((e) => e.campaniaId === filtro.campaniaId);
        if (filtro?.estado) items = items.filter((e) => e.estado === filtro.estado);
        return Promise.resolve(items.length);
    }
}

describe('Pruebas de Aceptación: Confirmación y Corrección de Ejecuciones de Labor (LAB-UC-009 y LAB-UC-010)', () => {
    let ejecucionRepo: RepositorioEjecucionesLaborEnMemoria;
    let inventarioMock: jest.Mocked<ProveedorInventarioPuerto>;
    let personalMock: jest.Mocked<ProveedorPersonalPuerto>;
    let territorioMock: jest.Mocked<ProveedorTerritorioPuerto>;
    let empresaMock: jest.Mocked<ResolvedorEmpresaPublico>;

    let ucIniciar: IniciarEjecucionLaborCasoUso;
    let ucDeclararConsumos: DeclararConsumosYEvidenciasCasoUso;
    let ucCambiarEstado: CambiarEstadoOperativoEjecucionCasoUso;
    let ucConfirmar: ConfirmarEjecucionLaborCasoUso;
    let ucPrepararCorreccion: PrepararCorreccionEjecucionCasoUso;
    let ucModificarVersion: ModificarVersionEnPreparacionCasoUso;
    let ucConfirmarCorreccion: ConfirmarCorreccionEjecucionCasoUso;
    let ucAnular: AnularEjecucionLaborCasoUso;
    let ucConsultar: ConsultarEjecucionLaborCasoUso;

    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const campaniaId = '018f3a2b-8c6e-7000-8000-000000000002';
    const tipoLaborId = '018f3a2b-8c6e-7000-8000-000000000003';
    const chacraId = '018f3a2b-8c6e-7000-8000-000000000010';
    const empleadoId = '018f3a2b-8c6e-7000-8000-000000000020';
    const adminId = '018f3a2b-8c6e-7000-8000-000000000091';
    const capatazId = '018f3a2b-8c6e-7000-8000-000000000081';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: adminId,
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['LAB-UC-005', 'LAB-UC-006', 'LAB-UC-007', 'LAB-UC-008', 'LAB-UC-009', 'LAB-UC-010'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-capataz',
        actorId: capatazId,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['LAB-UC-005', 'LAB-UC-006', 'LAB-UC-007', 'LAB-UC-008'],
    };

    beforeEach(() => {
        ejecucionRepo = new RepositorioEjecucionesLaborEnMemoria();

        inventarioMock = {
            confirmarConsumos: jest
                .fn()
                .mockImplementation(
                    async (
                        _empresa: string,
                        _ejecucion: string,
                        consumos: ItemConsumoInventarioDto[],
                    ): Promise<ResultadoProcesamientoConsumoDto[]> => {
                        return consumos.map((c) => ({
                            consumoId: c.consumoId,
                            aprobado: true,
                            motivoRechazo: null,
                        }));
                    },
                ),
        };

        personalMock = {
            validarEmpleadoActivo: jest.fn().mockResolvedValue(true),
            validarCuadrillaActiva: jest.fn().mockResolvedValue(true),
        };

        territorioMock = {
            obtenerLote: jest.fn().mockResolvedValue(null),
            validarLoteActivo: jest.fn().mockResolvedValue(true),
            validarChacraAsignada: jest.fn().mockResolvedValue(true),
        };

        empresaMock = {
            resolverPorId: jest.fn().mockResolvedValue({ id: empresaId, estado: 'ACTIVA' } as any),
            resolverPorAlias: jest.fn().mockResolvedValue(null),
        };

        const tipoLaborRepoMock = {
            obtenerPorId: jest.fn().mockResolvedValue({
                id: tipoLaborId,
                empresaId,
                estado: 'ACTIVO',
                requiereContexto: 'CHACRA',
            }),
        } as any;

        const ordenRepoMock = {
            obtenerPorId: jest.fn().mockResolvedValue(null),
        } as any;

        const campaniasMock = {
            obtenerCampaniaPorId: jest.fn().mockResolvedValue({ id: campaniaId, nombre: 'Campaña 2026/2027' }),
        } as any;

        const resolvedorCampania = {
            resolverCampania: jest.fn().mockResolvedValue(campaniaId),
        } as any;

        ucIniciar = new IniciarEjecucionLaborCasoUso(
            ejecucionRepo,
            ordenRepoMock,
            tipoLaborRepoMock,
            campaniasMock,
            territorioMock,
            empresaMock,
            resolvedorCampania,
        );

        ucDeclararConsumos = new DeclararConsumosYEvidenciasCasoUso(ejecucionRepo, territorioMock, empresaMock);
        ucCambiarEstado = new CambiarEstadoOperativoEjecucionCasoUso(ejecucionRepo, territorioMock, empresaMock);
        ucConfirmar = new ConfirmarEjecucionLaborCasoUso(ejecucionRepo, inventarioMock, empresaMock);
        ucPrepararCorreccion = new PrepararCorreccionEjecucionCasoUso(ejecucionRepo, empresaMock);
        ucModificarVersion = new ModificarVersionEnPreparacionCasoUso(ejecucionRepo, personalMock, empresaMock);
        ucConfirmarCorreccion = new ConfirmarCorreccionEjecucionCasoUso(ejecucionRepo, inventarioMock, empresaMock);
        ucAnular = new AnularEjecucionLaborCasoUso(ejecucionRepo, empresaMock);
        ucConsultar = new ConsultarEjecucionLaborCasoUso(ejecucionRepo, territorioMock, empresaMock);
    });

    it('Escenario 1 (@LAB-UC-009): Confirmación exitosa de una ejecución FINALIZADA por el Administrador', async () => {
        // Given: una ejecución en estado FINALIZADA con consumos declarados
        const ejecucionIniciada = await ucIniciar.ejecutar(
            {
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioReal: '2026-11-27T07:00:00.000Z',
            },
            contextoAdmin,
        );

        await ucDeclararConsumos.ejecutar(
            ejecucionIniciada.id,
            {
                consumos: [
                    {
                        articuloId: '018f3a2b-8c6e-7000-8000-000000000041',
                        almacenId: '018f3a2b-8c6e-7000-8000-000000000042',
                        cantidad: 25,
                        unidadId: '018f3a2b-8c6e-7000-8000-000000000043',
                    },
                ],
            },
            contextoAdmin,
        );

        await ucCambiarEstado.finalizar(ejecucionIniciada.id, { finReal: '2026-11-27T16:00:00.000Z' }, contextoAdmin);

        // When: el Administrador confirma la ejecución
        const ejecucionConfirmada = await ucConfirmar.ejecutar(ejecucionIniciada.id, contextoAdmin);

        // Then: el estado es CONFIRMADA, versión activa queda CONFIRMADA e inventario notificado
        expect(ejecucionConfirmada.estado).toBe(EstadoEjecucionLabor.CONFIRMADA);
        expect(ejecucionConfirmada.versionActiva.estado).toBe(EstadoVersionEjecucion.CONFIRMADA);
        expect(ejecucionConfirmada.versionActiva.consumos[0].estado).toBe(EstadoConsumoLabor.CONFIRMADO);
        expect(inventarioMock.confirmarConsumos).toHaveBeenCalled();
    });

    it('Escenario 2 (@LAB-UC-009 / LAB-DEP-008): Denegación a Capataz que intenta confirmar', async () => {
        // Given: una ejecución en estado FINALIZADA
        const ejecucionIniciada = await ucIniciar.ejecutar(
            {
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioReal: '2026-11-27T07:00:00.000Z',
            },
            contextoAdmin,
        );

        await ucCambiarEstado.finalizar(ejecucionIniciada.id, {}, contextoAdmin);

        // When/Then: el Capataz intenta confirmar y es rechazado
        await expect(ucConfirmar.ejecutar(ejecucionIniciada.id, contextoCapataz)).rejects.toThrow(ErrorAccesoDenegado);
    });

    it('Escenario 3 (@LAB-UC-009 / LAB-BR-022): Confirmación con insumo rechazado por Inventario registra rechazo parcial', async () => {
        const ejecucionIniciada = await ucIniciar.ejecutar(
            {
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioReal: '2026-11-27T07:00:00.000Z',
            },
            contextoAdmin,
        );

        await ucDeclararConsumos.ejecutar(
            ejecucionIniciada.id,
            {
                consumos: [
                    {
                        articuloId: '018f3a2b-8c6e-7000-8000-000000000041',
                        almacenId: '018f3a2b-8c6e-7000-8000-000000000042',
                        cantidad: 100,
                        unidadId: '018f3a2b-8c6e-7000-8000-000000000043',
                    },
                ],
            },
            contextoAdmin,
        );

        // Actualizamos el mock para que coincida con el id real generado
        inventarioMock.confirmarConsumos.mockImplementationOnce(async (_, __, consumos) => {
            return [
                {
                    consumoId: consumos[0].consumoId,
                    aprobado: false,
                    motivoRechazo: 'Quiebre de stock en depósito Chacra 10',
                },
            ];
        });

        await ucCambiarEstado.finalizar(ejecucionIniciada.id, {}, contextoAdmin);

        // When: el Administrador confirma la ejecución
        const resultado = await ucConfirmar.ejecutar(ejecucionIniciada.id, contextoAdmin);

        // Then: la ejecución se confirma igualmente con el consumo en estado RECHAZADO
        expect(resultado.estado).toBe(EstadoEjecucionLabor.CONFIRMADA);
        expect(resultado.versionActiva.consumos[0].estado).toBe(EstadoConsumoLabor.RECHAZADO);
        expect(resultado.versionActiva.consumos[0].motivoRechazo).toBe('Quiebre de stock en depósito Chacra 10');
    });

    it('Escenario 4, 5 y 6 (@LAB-UC-010 / LAB-BR-025): Ciclo de corrección versionada y sustitución atómica', async () => {
        // Given: una ejecución confirmada versión 1
        const ejecucionIniciada = await ucIniciar.ejecutar(
            {
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioReal: '2026-11-27T07:00:00.000Z',
            },
            contextoAdmin,
        );
        await ucCambiarEstado.finalizar(ejecucionIniciada.id, {}, contextoAdmin);
        await ucConfirmar.ejecutar(ejecucionIniciada.id, contextoAdmin);

        // Step 1: Preparar corrección
        const ejecucionEnPrep = await ucPrepararCorreccion.ejecutar(
            ejecucionIniciada.id,
            { motivo: 'Ajuste de rendimientos y personal por informe tardío' },
            contextoAdmin,
        );

        expect(ejecucionEnPrep.versionActiva.numeroVersion).toBe(1);
        expect(ejecucionEnPrep.versionActiva.estado).toBe(EstadoVersionEjecucion.CONFIRMADA);
        expect(ejecucionEnPrep.versionEnPreparacion).toBeDefined();
        expect(ejecucionEnPrep.versionEnPreparacion?.numeroVersion).toBe(2);
        expect(ejecucionEnPrep.versionEnPreparacion?.estado).toBe(EstadoVersionEjecucion.EN_PREPARACION);

        // Step 2: Modificar versión en preparación con validación de remuneración prohibida (LAB-BR-016)
        await expect(
            ucModificarVersion.ejecutar(
                ejecucionIniciada.id,
                {
                    participaciones: [
                        {
                            empleadoId,
                            remuneracion: 5000,
                            intervalos: [],
                        } as any,
                    ],
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorRemuneracionFueraDeModulo);

        // Modificar versión en preparación válidamente
        const ejecucionModificada = await ucModificarVersion.ejecutar(
            ejecucionIniciada.id,
            {
                notas: 'Observación corregida con supervisión técnica',
                participaciones: [
                    {
                        empleadoId,
                        porcentajeOperativo: 100,
                        cantidadIndividual: 12,
                        unidadMedidaId: '018f3a2b-8c6e-7000-8000-000000000055',
                        intervalos: [
                            {
                                inicio: '2026-11-27T07:00:00.000Z',
                                fin: '2026-11-27T15:00:00.000Z',
                            },
                        ],
                    },
                ],
            },
            contextoAdmin,
        );

        expect(ejecucionModificada.versionEnPreparacion?.notas).toBe('Observación corregida con supervisión técnica');
        expect(ejecucionModificada.versionEnPreparacion?.participaciones).toHaveLength(1);

        // Step 3: Confirmar la corrección atómicamente
        const ejecucionCorregida = await ucConfirmarCorreccion.ejecutar(ejecucionIniciada.id, contextoAdmin);

        expect(ejecucionCorregida.versionActiva.numeroVersion).toBe(2);
        expect(ejecucionCorregida.versionActiva.estado).toBe(EstadoVersionEjecucion.CONFIRMADA);
        expect(ejecucionCorregida.versionEnPreparacion).toBeNull();

        const v1 = ejecucionCorregida.versiones?.find((v) => v.numeroVersion === 1);
        expect(v1?.estado).toBe(EstadoVersionEjecucion.SUSTITUIDA);
    });

    it('Escenario 7 (@LAB-UC-010 / LAB-BR-026): Anulación trazable de una ejecución CONFIRMADA', async () => {
        // Given: una ejecución en estado CONFIRMADA
        const ejecucionIniciada = await ucIniciar.ejecutar(
            {
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioReal: '2026-11-27T07:00:00.000Z',
            },
            contextoAdmin,
        );
        await ucCambiarEstado.finalizar(ejecucionIniciada.id, {}, contextoAdmin);
        await ucConfirmar.ejecutar(ejecucionIniciada.id, contextoAdmin);

        // When: el Administrador anula la ejecución
        const ejecucionAnulada = await ucAnular.ejecutar(
            ejecucionIniciada.id,
            { motivoAnulacion: 'Labor duplicada por error humano en registro de campo' },
            contextoAdmin,
        );

        // Then: la ejecución y su versión quedan ANULADA con motivo trazable
        expect(ejecucionAnulada.estado).toBe(EstadoEjecucionLabor.ANULADA);
        expect(ejecucionAnulada.motivoAnulacion).toBe('Labor duplicada por error humano en registro de campo');
        expect(ejecucionAnulada.versionActiva.estado).toBe(EstadoVersionEjecucion.ANULADA);
    });

    it('Escenario 8 (@LAB-UC-010): Rechazo de anulación si la ejecución no está CONFIRMADA', async () => {
        // Given: una ejecución en estado FINALIZADA (pero no confirmada)
        const ejecucionIniciada = await ucIniciar.ejecutar(
            {
                campaniaId,
                tipoLaborId,
                chacraId,
                inicioReal: '2026-11-27T07:00:00.000Z',
            },
            contextoAdmin,
        );
        await ucCambiarEstado.finalizar(ejecucionIniciada.id, {}, contextoAdmin);

        // When/Then: intentar anularla debe lanzar ErrorAnulacionInvalida
        await expect(
            ucAnular.ejecutar(ejecucionIniciada.id, { motivoAnulacion: 'Intento de anulación prematura' }, contextoAdmin),
        ).rejects.toThrow(ErrorAnulacionInvalida);
    });
});
