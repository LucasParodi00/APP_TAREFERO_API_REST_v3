/* eslint-disable @typescript-eslint/unbound-method */
import {
    ControladorCultivos,
    ControladorVariedades,
    ControladorHabilitaciones,
    ControladorPerfiles,
    ControladorEstadosFenologicos,
} from '../../presentacion/controladores';
import {
    CrearCultivoCasoDeUso,
    InactivarCultivoCasoDeUso,
    CrearVariedadCasoDeUso,
    InactivarVariedadCasoDeUso,
    HabilitarCultivoEmpresaCasoDeUso,
    InhabilitarCultivoEmpresaCasoDeUso,
    HabilitarVariedadEmpresaCasoDeUso,
    InhabilitarVariedadEmpresaCasoDeUso,
    CrearPerfilCultivoCasoDeUso,
    CrearVersionPerfilCasoDeUso,
    ModificarBorradorPerfilCasoDeUso,
    PublicarVersionPerfilCasoDeUso,
    InactivarVersionPerfilCasoDeUso,
    CrearEstadoFenologicoCasoDeUso,
    ModificarEstadoFenologicoCasoDeUso,
    ReordenarEstadosFenologicosCasoDeUso,
    InactivarEstadoFenologicoCasoDeUso,
} from '../../aplicacion/comandos';
import {
    ListarHabilitacionesProductivasCasoDeUso,
    ConsultarPerfilCasoDeUso,
    ListarPerfilesCasoDeUso,
    ListarEstadosFenologicosCasoDeUso,
} from '../../aplicacion/consultas';
import { ConsultaCultivos } from '../../aplicacion/consultas/consulta-cultivos.puerto';
import { ConsultaVariedades } from '../../aplicacion/consultas/consulta-variedades.puerto';
import { ConsultaPerfiles } from '../../aplicacion/consultas/consulta-perfiles.puerto';
import { ConsultaEstadosFenologicos } from '../../aplicacion/consultas/consulta-estados-fenologicos.puerto';
import { RepositorioHabilitacionesCultivo } from '../../dominio/repositorios/repositorio-habilitaciones-cultivo';
import { RepositorioHabilitacionesVariedad } from '../../dominio/repositorios/repositorio-habilitaciones-variedad';
import { ContextoSolicitud, ResultadoPaginado } from '../../../../comun/aplicacion';
import {
    EstadoCultivo,
    EstadoVariedad,
    EstadoHabilitacion,
    AlcancePerfil,
    EstadoFenologicoEntidad,
} from '../../dominio/enumeraciones';

describe('T16 — Presentación: Controladores HTTP de Contexto Productivo', () => {
    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-1',
        empresaId: 'emp-1',
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-001', 'CUL-UC-002', 'CUL-UC-012', 'CUL-UC-013'],
    };

    describe('ControladorCultivos', () => {
        let controller: ControladorCultivos;
        let crearCultivoMock: jest.Mocked<CrearCultivoCasoDeUso>;
        let inactivarCultivoMock: jest.Mocked<InactivarCultivoCasoDeUso>;
        let consultaCultivosMock: jest.Mocked<ConsultaCultivos>;

        beforeEach(() => {
            crearCultivoMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<CrearCultivoCasoDeUso>;
            inactivarCultivoMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<InactivarCultivoCasoDeUso>;
            consultaCultivosMock = {
                listar: jest.fn(),
                consultarPorId: jest.fn(),
            };
            controller = new ControladorCultivos(crearCultivoMock, inactivarCultivoMock, consultaCultivosMock);
        });

        it('crearCultivo delega en el caso de uso', async () => {
            crearCultivoMock.ejecutar.mockResolvedValueOnce({
                id: 'cult-1',
                codigo: 'YERBA',
                nombre: 'Yerba Mate',
                estado: EstadoCultivo.ACTIVO,
            });

            const res = await controller.crearCultivo({ codigo: 'YERBA', nombre: 'Yerba Mate' }, contexto);
            expect(res.codigo).toBe('YERBA');
            expect(crearCultivoMock.ejecutar).toHaveBeenCalledTimes(1);
        });

        it('listarCultivos retorna resultado paginado', async () => {
            consultaCultivosMock.listar.mockResolvedValueOnce(ResultadoPaginado.crear([], 0, { limite: 10, desplazamiento: 0 }));
            const res = await controller.listarCultivos({ limite: 10, desplazamiento: 0 });
            expect(res.datos).toEqual([]);
        });
    });

    describe('ControladorVariedades', () => {
        let controller: ControladorVariedades;
        let crearVariedadMock: jest.Mocked<CrearVariedadCasoDeUso>;
        let inactivarVariedadMock: jest.Mocked<InactivarVariedadCasoDeUso>;
        let consultaVariedadesMock: jest.Mocked<ConsultaVariedades>;

        beforeEach(() => {
            crearVariedadMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<CrearVariedadCasoDeUso>;
            inactivarVariedadMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<InactivarVariedadCasoDeUso>;
            consultaVariedadesMock = {
                listar: jest.fn(),
                consultarPorId: jest.fn(),
            };
            controller = new ControladorVariedades(crearVariedadMock, inactivarVariedadMock, consultaVariedadesMock);
        });

        it('crearVariedad delega en el caso de uso', async () => {
            crearVariedadMock.ejecutar.mockResolvedValueOnce({
                id: 'var-1',
                cultivoId: 'cult-1',
                codigo: 'CRIOLLA',
                nombre: 'Criolla',
                estado: EstadoVariedad.ACTIVA,
            });

            const res = await controller.crearVariedad('cult-1', { codigo: 'CRIOLLA', nombre: 'Criolla' }, contexto);
            expect(res.codigo).toBe('CRIOLLA');
            expect(crearVariedadMock.ejecutar).toHaveBeenCalledTimes(1);
        });
    });

    describe('ControladorHabilitaciones', () => {
        let controller: ControladorHabilitaciones;
        let listarHabMock: jest.Mocked<ListarHabilitacionesProductivasCasoDeUso>;
        let habCultivoMock: jest.Mocked<HabilitarCultivoEmpresaCasoDeUso>;
        let inhabCultivoMock: jest.Mocked<InhabilitarCultivoEmpresaCasoDeUso>;
        let habVariedadMock: jest.Mocked<HabilitarVariedadEmpresaCasoDeUso>;
        let inhabVariedadMock: jest.Mocked<InhabilitarVariedadEmpresaCasoDeUso>;
        let repoHabCultivoMock: jest.Mocked<RepositorioHabilitacionesCultivo>;
        let repoHabVariedadMock: jest.Mocked<RepositorioHabilitacionesVariedad>;

        beforeEach(() => {
            listarHabMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<ListarHabilitacionesProductivasCasoDeUso>;
            habCultivoMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<HabilitarCultivoEmpresaCasoDeUso>;
            inhabCultivoMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<InhabilitarCultivoEmpresaCasoDeUso>;
            habVariedadMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<HabilitarVariedadEmpresaCasoDeUso>;
            inhabVariedadMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<InhabilitarVariedadEmpresaCasoDeUso>;
            repoHabCultivoMock = {
                guardar: jest.fn(),
                buscarPorId: jest.fn(),
                buscarPorEmpresaYCultivo: jest.fn(),
            };
            repoHabVariedadMock = {
                guardar: jest.fn(),
                buscarPorId: jest.fn(),
                buscarPorEmpresaYVariedad: jest.fn(),
            };

            controller = new ControladorHabilitaciones(
                listarHabMock,
                habCultivoMock,
                inhabCultivoMock,
                habVariedadMock,
                inhabVariedadMock,
                repoHabCultivoMock,
                repoHabVariedadMock,
            );
        });

        it('habilitarCultivo delega en el caso de uso', async () => {
            habCultivoMock.ejecutar.mockResolvedValueOnce({
                id: 'hab-1',
                empresaId: 'emp-1',
                cultivoId: 'cult-1',
                cultivoCodigo: 'YERBA',
                cultivoNombre: 'Yerba Mate',
                estado: EstadoHabilitacion.HABILITADA,
            });

            const res = await controller.habilitarCultivo({ cultivoId: 'cult-1' }, contexto);
            expect(res.cultivoCodigo).toBe('YERBA');
        });
    });

    describe('ControladorPerfiles', () => {
        let controller: ControladorPerfiles;
        let crearPerfilMock: jest.Mocked<CrearPerfilCultivoCasoDeUso>;
        let crearVersionMock: jest.Mocked<CrearVersionPerfilCasoDeUso>;
        let modBorradorMock: jest.Mocked<ModificarBorradorPerfilCasoDeUso>;
        let publicarVersionMock: jest.Mocked<PublicarVersionPerfilCasoDeUso>;
        let inactivarVersionMock: jest.Mocked<InactivarVersionPerfilCasoDeUso>;
        let consultarPerfilMock: jest.Mocked<ConsultarPerfilCasoDeUso>;
        let listarPerfilesMock: jest.Mocked<ListarPerfilesCasoDeUso>;
        let consultaPerfilesMock: jest.Mocked<ConsultaPerfiles>;

        beforeEach(() => {
            crearPerfilMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<CrearPerfilCultivoCasoDeUso>;
            crearVersionMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<CrearVersionPerfilCasoDeUso>;
            modBorradorMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<ModificarBorradorPerfilCasoDeUso>;
            publicarVersionMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<PublicarVersionPerfilCasoDeUso>;
            inactivarVersionMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<InactivarVersionPerfilCasoDeUso>;
            consultarPerfilMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<ConsultarPerfilCasoDeUso>;
            listarPerfilesMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<ListarPerfilesCasoDeUso>;
            consultaPerfilesMock = {
                listar: jest.fn(),
                consultarPorId: jest.fn(),
                consultarVersion: jest.fn(),
                consultarVersionPorNumero: jest.fn(),
            };

            controller = new ControladorPerfiles(
                crearPerfilMock,
                crearVersionMock,
                modBorradorMock,
                publicarVersionMock,
                inactivarVersionMock,
                consultarPerfilMock,
                listarPerfilesMock,
                consultaPerfilesMock,
            );
        });

        it('crearPerfil delega en el caso de uso', async () => {
            crearPerfilMock.ejecutar.mockResolvedValueOnce({
                id: 'perf-1',
                cultivoId: 'cult-1',
                alcance: AlcancePerfil.BASE,
                empresaId: null,
                loteId: null,
                nombre: 'Perfil Base',
                descripcion: null,
                versiones: [],
            });

            const res = await controller.crearPerfil(
                {
                    cultivoId: 'cult-1',
                    alcance: AlcancePerfil.BASE,
                    nombre: 'Perfil Base',
                },
                contexto,
            );

            expect(res.id).toBe('perf-1');
        });
    });

    describe('ControladorEstadosFenologicos', () => {
        let controller: ControladorEstadosFenologicos;
        let crearEstadoMock: jest.Mocked<CrearEstadoFenologicoCasoDeUso>;
        let modEstadoMock: jest.Mocked<ModificarEstadoFenologicoCasoDeUso>;
        let reordenarEstadosMock: jest.Mocked<ReordenarEstadosFenologicosCasoDeUso>;
        let inactivarEstadoMock: jest.Mocked<InactivarEstadoFenologicoCasoDeUso>;
        let listarEstadosMock: jest.Mocked<ListarEstadosFenologicosCasoDeUso>;
        let consultaEstadosMock: jest.Mocked<ConsultaEstadosFenologicos>;

        beforeEach(() => {
            crearEstadoMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<CrearEstadoFenologicoCasoDeUso>;
            modEstadoMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<ModificarEstadoFenologicoCasoDeUso>;
            reordenarEstadosMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<ReordenarEstadosFenologicosCasoDeUso>;
            inactivarEstadoMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<InactivarEstadoFenologicoCasoDeUso>;
            listarEstadosMock = { ejecutar: jest.fn() } as unknown as jest.Mocked<ListarEstadosFenologicosCasoDeUso>;
            consultaEstadosMock = {
                listarPorCultivo: jest.fn(),
                consultarPorId: jest.fn(),
            };

            controller = new ControladorEstadosFenologicos(
                crearEstadoMock,
                modEstadoMock,
                reordenarEstadosMock,
                inactivarEstadoMock,
                listarEstadosMock,
                consultaEstadosMock,
            );
        });

        it('crearEstado delega en el caso de uso', async () => {
            crearEstadoMock.ejecutar.mockResolvedValueOnce({
                id: 'ef-1',
                empresaId: 'emp-1',
                cultivoId: 'cult-1',
                codigo: 'BROTACION',
                nombre: 'Brotación',
                descripcion: null,
                orden: 1,
                estado: EstadoFenologicoEntidad.ACTIVO,
            });

            const res = await controller.crearEstado(
                'cult-1',
                {
                    codigo: 'BROTACION',
                    nombre: 'Brotación',
                    orden: 1,
                },
                contexto,
            );

            expect(res.codigo).toBe('BROTACION');
        });
    });
});
