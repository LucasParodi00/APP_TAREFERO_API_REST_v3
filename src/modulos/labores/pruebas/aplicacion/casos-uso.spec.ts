import { CrearTipoLaborCasoUso } from '../../aplicacion/casos-uso/crear-tipo-labor.caso-uso';
import { ModificarTipoLaborCasoUso } from '../../aplicacion/casos-uso/modificar-tipo-labor.caso-uso';
import { InactivarTipoLaborCasoUso } from '../../aplicacion/casos-uso/inactivar-tipo-labor.caso-uso';
import { ActivarTipoLaborCasoUso } from '../../aplicacion/casos-uso/activar-tipo-labor.caso-uso';
import { ObtenerTipoLaborPorIdCasoUso } from '../../aplicacion/casos-uso/obtener-tipo-labor-por-id.caso-uso';
import { ListarTiposLaborCasoUso } from '../../aplicacion/casos-uso/listar-tipos-labor.caso-uso';
import { TipoLaborRepositorioPuerto } from '../../aplicacion/puertos/tipo-labor-repositorio.puerto';
import { ProveedorUnidadesPuerto } from '../../aplicacion/puertos/proveedor-unidades.puerto';
import { ResolvedorEmpresaPublico } from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { TipoLabor } from '../../dominio/entidades/tipo-labor.entidad';
import { CodigoTipoLabor } from '../../dominio/objetos-valor/codigo-tipo-labor.vo';
import { NombreTipoLabor } from '../../dominio/objetos-valor/nombre-tipo-labor.vo';
import { EstadoTipoLabor, TipoContextoRequerido, TipoMagnitud } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorTipoLaborInvalido,
    ErrorMagnitudRequerida,
} from '../../dominio/errores/errores-labores';
import { ContextoSolicitud } from '../../../../comun/aplicacion';

describe('T04 - Casos de uso de administración de Tipos de Labor (LAB-UC-001)', () => {
    let repoMock: jest.Mocked<TipoLaborRepositorioPuerto>;
    let unidadesMock: jest.Mocked<ProveedorUnidadesPuerto>;
    let empresaMock: jest.Mocked<ResolvedorEmpresaPublico>;

    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const unidadHa = '01a20d79-0207-729e-9f80-f4164702bb85';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-admin',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['LAB-UC-001'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-2',
        actorId: 'usr-capataz',
        empresaId,
        roles: ['CAPATAZ'],
        permisos: [],
    };

    beforeEach(() => {
        repoMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn().mockResolvedValue(null),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            buscarPorNombre: jest.fn().mockResolvedValue(null),
            listar: jest.fn().mockResolvedValue({ elementos: [], total: 0, limite: 20, desplazamiento: 0 }),
        };

        unidadesMock = {
            obtenerPorId: jest.fn().mockImplementation((id: string) => {
                if (id === unidadHa) {
                    return Promise.resolve({
                        id,
                        codigo: 'HECTAREA',
                        simbolo: 'ha',
                        magnitud: 'SUPERFICIE',
                        activa: true,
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
    });

    describe('CrearTipoLaborCasoUso', () => {
        it('debe denegar el acceso a un actor sin rol Administrador ni permiso LAB-UC-001', async () => {
            const casoUso = new CrearTipoLaborCasoUso(repoMock, unidadesMock, empresaMock);
            await expect(
                casoUso.ejecutar(
                    {
                        codigo: 'PODA',
                        nombre: 'Poda',
                        contextosRequeridos: [],
                        magnitudes: [],
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe rechazar si la empresa no existe o no está ACTIVA (LAB-BR-001, LAB-DEP-001)', async () => {
            empresaMock.resolverPorId.mockResolvedValueOnce(null);
            const casoUso = new CrearTipoLaborCasoUso(repoMock, unidadesMock, empresaMock);

            await expect(
                casoUso.ejecutar(
                    {
                        codigo: 'PODA',
                        nombre: 'Poda',
                        contextosRequeridos: [],
                        magnitudes: [],
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorTenantInvalido);
        });

        it('debe rechazar si el código ya existe en la Empresa con ErrorTipoLaborInvalido (LAB-BR-002)', async () => {
            repoMock.buscarPorCodigo.mockResolvedValueOnce({} as TipoLabor);
            const casoUso = new CrearTipoLaborCasoUso(repoMock, unidadesMock, empresaMock);

            await expect(
                casoUso.ejecutar(
                    {
                        codigo: 'PODA',
                        nombre: 'Poda',
                        contextosRequeridos: [],
                        magnitudes: [],
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorTipoLaborInvalido);
        });

        it('debe rechazar si la unidad asignada a SUPERFICIE no existe o es incompatible (LAB-BR-019)', async () => {
            const casoUso = new CrearTipoLaborCasoUso(repoMock, unidadesMock, empresaMock);

            await expect(
                casoUso.ejecutar(
                    {
                        codigo: 'COSECHA',
                        nombre: 'Cosecha',
                        contextosRequeridos: [],
                        magnitudes: [
                            {
                                tipoMagnitud: TipoMagnitud.SUPERFICIE,
                                unidadId: 'unidad-inexistente',
                                requeridaParaConfirmar: true,
                                permiteAtribucionIndividual: false,
                            },
                        ],
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorMagnitudRequerida);
        });

        it('debe crear el Tipo de Labor exitosamente en estado ACTIVO', async () => {
            const casoUso = new CrearTipoLaborCasoUso(repoMock, unidadesMock, empresaMock);

            const resultado = await casoUso.ejecutar(
                {
                    codigo: 'COSECHA',
                    nombre: 'Cosecha de Yerba Mate',
                    descripcion: 'Cosecha manual',
                    contextosRequeridos: [TipoContextoRequerido.LOTE],
                    magnitudes: [
                        {
                            tipoMagnitud: TipoMagnitud.SUPERFICIE,
                            unidadId: unidadHa,
                            requeridaParaConfirmar: true,
                            permiteAtribucionIndividual: false,
                        },
                    ],
                },
                contextoAdmin,
            );

            expect(resultado.codigo).toBe('COSECHA');
            expect(resultado.nombre).toBe('Cosecha de Yerba Mate');
            expect(resultado.estado).toBe(EstadoTipoLabor.ACTIVO);
            expect(resultado.version).toBe(1);
            expect(repoMock.guardar).toHaveBeenCalledTimes(1);
        });
    });

    describe('Modificar, Inactivar y Activar', () => {
        it('debe modificar el Tipo de Labor e incrementar la versión', async () => {
            const tipo = TipoLabor.crear({
                empresaId,
                codigo: new CodigoTipoLabor('PODA'),
                nombre: new NombreTipoLabor('Poda'),
                contextosRequeridos: [],
                magnitudes: [],
            });
            repoMock.obtenerPorId.mockResolvedValueOnce(tipo);

            const casoUso = new ModificarTipoLaborCasoUso(repoMock, unidadesMock, empresaMock);
            const resultado = await casoUso.ejecutar(
                tipo.id,
                {
                    nombre: 'Poda Alta',
                    descripcion: 'Poda de copa alta',
                    contextosRequeridos: [TipoContextoRequerido.CHACRA],
                    magnitudes: [],
                },
                contextoAdmin,
            );

            expect(resultado.nombre).toBe('Poda Alta');
            expect(resultado.version).toBe(2);
            expect(repoMock.guardar).toHaveBeenCalledTimes(1);
        });

        it('debe inactivar el Tipo de Labor', async () => {
            const tipo = TipoLabor.crear({
                empresaId,
                codigo: new CodigoTipoLabor('PODA'),
                nombre: new NombreTipoLabor('Poda'),
                contextosRequeridos: [],
                magnitudes: [],
            });
            repoMock.obtenerPorId.mockResolvedValueOnce(tipo);

            const casoUso = new InactivarTipoLaborCasoUso(repoMock, empresaMock);
            const resultado = await casoUso.ejecutar(tipo.id, contextoAdmin);

            expect(resultado.estado).toBe(EstadoTipoLabor.INACTIVO);
            expect(resultado.version).toBe(2);
        });

        it('debe reactivar el Tipo de Labor', async () => {
            const tipo = TipoLabor.crear({
                empresaId,
                codigo: new CodigoTipoLabor('PODA'),
                nombre: new NombreTipoLabor('Poda'),
                contextosRequeridos: [],
                magnitudes: [],
            });
            tipo.inactivar();
            repoMock.obtenerPorId.mockResolvedValueOnce(tipo);

            const casoUso = new ActivarTipoLaborCasoUso(repoMock, empresaMock);
            const resultado = await casoUso.ejecutar(tipo.id, contextoAdmin);

            expect(resultado.estado).toBe(EstadoTipoLabor.ACTIVO);
            expect(resultado.version).toBe(3);
        });
    });

    describe('Consultas (Obtener y Listar)', () => {
        it('debe obtener un Tipo de Labor por ID', async () => {
            const tipo = TipoLabor.crear({
                empresaId,
                codigo: new CodigoTipoLabor('PODA'),
                nombre: new NombreTipoLabor('Poda'),
                contextosRequeridos: [],
                magnitudes: [],
            });
            repoMock.obtenerPorId.mockResolvedValueOnce(tipo);

            const casoUso = new ObtenerTipoLaborPorIdCasoUso(repoMock, empresaMock);
            const resultado = await casoUso.ejecutar(tipo.id, contextoAdmin);

            expect(resultado.id).toBe(tipo.id);
            expect(resultado.codigo).toBe('PODA');
        });

        it('debe listar tipos de labor paginados', async () => {
            const tipo = TipoLabor.crear({
                empresaId,
                codigo: new CodigoTipoLabor('PODA'),
                nombre: new NombreTipoLabor('Poda'),
                contextosRequeridos: [],
                magnitudes: [],
            });
            repoMock.listar.mockResolvedValueOnce({ elementos: [tipo], total: 1, limite: 10, desplazamiento: 0 });

            const casoUso = new ListarTiposLaborCasoUso(repoMock, empresaMock);
            const resultado = await casoUso.ejecutar({ limite: 10, desplazamiento: 0 }, contextoAdmin);

            expect(resultado.total).toBe(1);
            expect(resultado.elementos).toHaveLength(1);
            expect(resultado.elementos[0].codigo).toBe('PODA');
        });
    });
});
