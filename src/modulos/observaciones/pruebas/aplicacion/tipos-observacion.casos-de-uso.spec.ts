import { CrearTipoObservacionCasoDeUso } from '../../aplicacion/comandos/crear-tipo-observacion.caso-de-uso';
import { ModificarTipoObservacionCasoDeUso } from '../../aplicacion/comandos/modificar-tipo-observacion.caso-de-uso';
import { InactivarTipoObservacionCasoDeUso } from '../../aplicacion/comandos/inactivar-tipo-observacion.caso-de-uso';
import { ListarTiposObservacionCasoDeUso } from '../../aplicacion/consultas/listar-tipos-observacion.caso-de-uso';
import { ConsultarTipoObservacionCasoDeUso } from '../../aplicacion/consultas/consultar-tipo-observacion.caso-de-uso';
import {
    RepositorioTiposObservacion,
    TipoObservacion,
    EstadoTipoObservacion,
    ClasificacionTipoObservacion,
    ErrorAccesoDenegado,
    ErrorTipoObservacionNoEncontrado,
    ErrorTipoObservacionInvalido,
} from '../../dominio';
import { ConsultaTiposObservacionPuerto, RespuestaPaginada } from '../../aplicacion/puertos';
import { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';

describe('Casos de Uso de Tipos de Observación (OBS-UC-001)', () => {
    let repo: jest.Mocked<RepositorioTiposObservacion>;
    let consultaPuerto: jest.Mocked<ConsultaTiposObservacionPuerto>;
    let generadorId: jest.Mocked<GeneradorIdentificadores>;
    let reloj: jest.Mocked<Reloj>;

    const ahora = new Date('2026-11-20T10:00:00Z');
    const empresaId = '019349c8-0000-7000-8000-000000000001';
    const cuentaAdminId = '019349c8-0000-7000-8000-000000000010';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: cuentaAdminId,
        cuentaEmpresaId: cuentaAdminId,
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['OBS-UC-001'],
    };

    const contextoCapatazSinPermiso: ContextoSolicitud = {
        solicitudId: 'sol-2',
        actorId: '019349c8-0000-7000-8000-000000000020',
        cuentaEmpresaId: '019349c8-0000-7000-8000-000000000020',
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['OBS-UC-006'],
    };

    beforeEach(() => {
        repo = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn(),
            buscarPorNombre: jest.fn(),
            listarPorEmpresa: jest.fn(),
        };

        consultaPuerto = {
            listar: jest.fn(),
            consultarPorId: jest.fn(),
        };

        generadorId = {
            generar: jest.fn().mockReturnValue('019349c8-0000-7000-8000-000000000999'),
        };

        reloj = {
            ahora: jest.fn().mockReturnValue(ahora),
        };
    });

    describe('CrearTipoObservacionCasoDeUso', () => {
        it('debe permitir crear un tipo a un Administrador con permiso OBS-UC-001', async () => {
            repo.buscarPorNombre.mockResolvedValue(null);
            const casoDeUso = new CrearTipoObservacionCasoDeUso(repo, generadorId, reloj);

            const resultado = await casoDeUso.ejecutar(
                {
                    nombre: 'Rotura de caño',
                    descripcion: 'Pérdida en caño de riego o abastecimiento',
                    clasificacion: ClasificacionTipoObservacion.GENERAL,
                },
                contextoAdmin,
            );

            expect(resultado.id).toBe('019349c8-0000-7000-8000-000000000999');
            expect(resultado.empresaId).toBe(empresaId);
            expect(resultado.nombre).toBe('Rotura de caño');
            expect(resultado.estado).toBe(EstadoTipoObservacion.ACTIVO);
            expect(repo.guardar).toHaveBeenCalled();
        });

        it('debe rechazar la creación si el usuario no tiene permiso OBS-UC-001', async () => {
            const casoDeUso = new CrearTipoObservacionCasoDeUso(repo, generadorId, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        nombre: 'Rotura de caño',
                    },
                    contextoCapatazSinPermiso,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe rechazar la creación si ya existe un tipo con el mismo nombre en la empresa', async () => {
            const existente = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId,
                nombre: 'Rotura de caño',
            });
            repo.buscarPorNombre.mockResolvedValue(existente);
            const casoDeUso = new CrearTipoObservacionCasoDeUso(repo, generadorId, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        nombre: 'Rotura de caño',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorTipoObservacionInvalido);
        });
    });

    describe('ModificarTipoObservacionCasoDeUso', () => {
        it('debe modificar el tipo existente', async () => {
            const tipo = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId,
                nombre: 'Nombre viejo',
            });
            repo.obtenerPorId.mockResolvedValue(tipo);
            const casoDeUso = new ModificarTipoObservacionCasoDeUso(repo, reloj);

            const resultado = await casoDeUso.ejecutar(
                {
                    id: tipo.id,
                    nombre: 'Nombre nuevo',
                    descripcion: 'Nueva descripción',
                },
                contextoAdmin,
            );

            expect(resultado.nombre).toBe('Nombre nuevo');
            expect(resultado.descripcion).toBe('Nueva descripción');
            expect(repo.guardar).toHaveBeenCalledWith(tipo);
        });

        it('debe fallar si el tipo no existe', async () => {
            repo.obtenerPorId.mockResolvedValue(null);
            const casoDeUso = new ModificarTipoObservacionCasoDeUso(repo, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        id: '019349c8-0000-7000-8000-000000000999',
                        nombre: 'Nombre nuevo',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorTipoObservacionNoEncontrado);
        });
    });

    describe('InactivarTipoObservacionCasoDeUso', () => {
        it('debe inactivar el tipo de observación', async () => {
            const tipo = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId,
                nombre: 'Tipo a inactivar',
            });
            repo.obtenerPorId.mockResolvedValue(tipo);
            const casoDeUso = new InactivarTipoObservacionCasoDeUso(repo, reloj);

            const resultado = await casoDeUso.ejecutar({ id: tipo.id }, contextoAdmin);

            expect(resultado.estado).toBe(EstadoTipoObservacion.INACTIVO);
            expect(repo.guardar).toHaveBeenCalledWith(tipo);
        });
    });

    describe('Consultas de Tipos de Observación', () => {
        it('ListarTiposObservacionCasoDeUso debe delegar en el puerto de consulta', async () => {
            consultaPuerto.listar.mockResolvedValue({
                elementos: [
                    {
                        id: '019349c8-0000-7000-8000-000000000101',
                        empresaId,
                        nombre: 'Tipo 1',
                        descripcion: null,
                        clasificacion: 'GENERAL',
                        estado: 'ACTIVO',
                        creadoEn: ahora,
                        actualizadoEn: ahora,
                    },
                ],
                total: 1,
                limite: 10,
                desplazamiento: 0,
            });

            const casoDeUso = new ListarTiposObservacionCasoDeUso(consultaPuerto);
            const res = await casoDeUso.ejecutar({}, contextoAdmin);

            expect(res.total).toBe(1);
            expect(res.elementos[0].nombre).toBe('Tipo 1');
        });

        it('ConsultarTipoObservacionCasoDeUso debe retornar detalle o lanzar si no existe', async () => {
            consultaPuerto.consultarPorId.mockResolvedValue(null);
            const casoDeUso = new ConsultarTipoObservacionCasoDeUso(consultaPuerto);

            await expect(casoDeUso.ejecutar({ id: '019349c8-0000-7000-8000-000000000999' }, contextoAdmin)).rejects.toThrow(
                ErrorTipoObservacionNoEncontrado,
            );
        });
    });
});
