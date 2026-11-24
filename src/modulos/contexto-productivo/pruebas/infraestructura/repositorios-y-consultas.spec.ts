/* eslint-disable @typescript-eslint/unbound-method */
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { CriteriosPaginacion } from '../../../../comun/aplicacion';
import {
    CultivoTypeOrmEntity,
    VariedadTypeOrmEntity,
    PerfilCultivoTypeOrmEntity,
    VersionPerfilCultivoTypeOrmEntity,
    CampoPerfilTypeOrmEntity,
    HabilitacionCultivoEmpresaTypeOrmEntity,
    HabilitacionVariedadEmpresaTypeOrmEntity,
    EstadoFenologicoTypeOrmEntity,
} from '../../infraestructura/persistencia/typeorm/entidades';
import {
    RepositorioCultivosTypeOrm,
    RepositorioVariedadesTypeOrm,
    RepositorioPerfilesCultivoTypeOrm,
    RepositorioHabilitacionesCultivoTypeOrm,
    RepositorioHabilitacionesVariedadTypeOrm,
    RepositorioEstadosFenologicosTypeOrm,
} from '../../infraestructura/persistencia/typeorm/repositorios';
import {
    ConsultaCultivosTypeOrm,
    ConsultaVariedadesTypeOrm,
    ConsultaPerfilesTypeOrm,
    ConsultaHabilitacionesTypeOrm,
    ConsultaEstadosFenologicosTypeOrm,
} from '../../infraestructura/persistencia/typeorm/consultas';
import { Cultivo } from '../../dominio/agregados/cultivo';
import { Variedad } from '../../dominio/agregados/variedad';
import { PerfilCultivo } from '../../dominio/agregados/perfil-cultivo';
import { CampoPerfil } from '../../dominio/entidades/campo-perfil';
import { HabilitacionCultivoEmpresa } from '../../dominio/agregados/habilitacion-cultivo-empresa';
import { HabilitacionVariedadEmpresa } from '../../dominio/agregados/habilitacion-variedad-empresa';
import { EstadoFenologico } from '../../dominio/agregados/estado-fenologico';
import {
    CodigoCultivo,
    NombreCultivo,
    CodigoVariedad,
    NombreVariedad,
    CodigoCampoPerfil,
    CodigoEstadoFenologico,
    OrdenEstadoFenologico,
} from '../../dominio/objetos-valor';
import {
    AlcancePerfil,
    DestinoCampoPerfil,
    TipoCampoPerfil,
    EstadoCultivo,
    EstadoVariedad,
    EstadoVersionPerfil,
    EstadoHabilitacion,
    EstadoFenologicoEntidad,
} from '../../dominio/enumeraciones';

describe('T14 — Infraestructura: Repositorios y Consultas TypeORM de Contexto Productivo', () => {
    describe('Repositorios TypeORM', () => {
        let repoCultivosMock: jest.Mocked<Repository<CultivoTypeOrmEntity>>;
        let repoVariedadesMock: jest.Mocked<Repository<VariedadTypeOrmEntity>>;
        let repoPerfilesMock: jest.Mocked<Repository<PerfilCultivoTypeOrmEntity>>;
        let repoVersionesMock: jest.Mocked<Repository<VersionPerfilCultivoTypeOrmEntity>>;
        let repoCamposMock: jest.Mocked<Repository<CampoPerfilTypeOrmEntity>>;
        let repoHabCultivoMock: jest.Mocked<Repository<HabilitacionCultivoEmpresaTypeOrmEntity>>;
        let repoHabVariedadMock: jest.Mocked<Repository<HabilitacionVariedadEmpresaTypeOrmEntity>>;
        let repoEstadosMock: jest.Mocked<Repository<EstadoFenologicoTypeOrmEntity>>;

        beforeEach(() => {
            repoCultivosMock = {
                save: jest.fn().mockResolvedValue(new CultivoTypeOrmEntity()),
                findOne: jest.fn().mockResolvedValue(null),
                manager: {
                    createQueryBuilder: jest.fn().mockReturnValue({
                        select: jest.fn().mockReturnThis(),
                        from: jest.fn().mockReturnThis(),
                        where: jest.fn().mockReturnThis(),
                        limit: jest.fn().mockReturnThis(),
                        getRawOne: jest.fn().mockResolvedValue(null),
                    }),
                },
            } as unknown as jest.Mocked<Repository<CultivoTypeOrmEntity>>;

            repoVariedadesMock = {
                save: jest.fn().mockResolvedValue(new VariedadTypeOrmEntity()),
                findOne: jest.fn().mockResolvedValue(null),
                manager: {
                    createQueryBuilder: jest.fn().mockReturnValue({
                        select: jest.fn().mockReturnThis(),
                        from: jest.fn().mockReturnThis(),
                        where: jest.fn().mockReturnThis(),
                        limit: jest.fn().mockReturnThis(),
                        getRawOne: jest.fn().mockResolvedValue(null),
                    }),
                },
            } as unknown as jest.Mocked<Repository<VariedadTypeOrmEntity>>;

            repoPerfilesMock = {
                save: jest.fn().mockResolvedValue(new PerfilCultivoTypeOrmEntity()),
                findOne: jest.fn().mockResolvedValue(null),
                createQueryBuilder: jest.fn().mockReturnValue({
                    setLock: jest.fn().mockReturnThis(),
                    where: jest.fn().mockReturnThis(),
                    getOne: jest.fn().mockResolvedValue(null),
                }),
            } as unknown as jest.Mocked<Repository<PerfilCultivoTypeOrmEntity>>;

            repoVersionesMock = {
                save: jest.fn().mockResolvedValue([]),
                find: jest.fn().mockResolvedValue([]),
                findOne: jest.fn().mockResolvedValue(null),
            } as unknown as jest.Mocked<Repository<VersionPerfilCultivoTypeOrmEntity>>;

            repoCamposMock = {
                save: jest.fn().mockResolvedValue([]),
                find: jest.fn().mockResolvedValue([]),
            } as unknown as jest.Mocked<Repository<CampoPerfilTypeOrmEntity>>;

            repoHabCultivoMock = {
                save: jest.fn().mockResolvedValue(new HabilitacionCultivoEmpresaTypeOrmEntity()),
                findOne: jest.fn().mockResolvedValue(null),
            } as unknown as jest.Mocked<Repository<HabilitacionCultivoEmpresaTypeOrmEntity>>;

            repoHabVariedadMock = {
                save: jest.fn().mockResolvedValue(new HabilitacionVariedadEmpresaTypeOrmEntity()),
                findOne: jest.fn().mockResolvedValue(null),
            } as unknown as jest.Mocked<Repository<HabilitacionVariedadEmpresaTypeOrmEntity>>;

            repoEstadosMock = {
                save: jest.fn().mockResolvedValue(new EstadoFenologicoTypeOrmEntity()),
                find: jest.fn().mockResolvedValue([]),
                findOne: jest.fn().mockResolvedValue(null),
            } as unknown as jest.Mocked<Repository<EstadoFenologicoTypeOrmEntity>>;
        });

        describe('RepositorioCultivosTypeOrm', () => {
            it('debe guardar y buscar un cultivo por ID y por código', async () => {
                const repo = new RepositorioCultivosTypeOrm(repoCultivosMock);
                const cultivo = Cultivo.crear({
                    id: new IdentificadorUuid(randomUUID()),
                    codigo: CodigoCultivo.crear('YERBA_MATE'),
                    nombre: NombreCultivo.crear('Yerba Mate'),
                });

                await repo.guardar(cultivo);
                expect(repoCultivosMock.save).toHaveBeenCalledTimes(1);

                repoCultivosMock.findOne.mockResolvedValueOnce({
                    id: cultivo.id.valor,
                    codigo: 'YERBA_MATE',
                    nombre: 'Yerba Mate',
                    nombreNormalizado: 'yerba mate',
                    descripcion: null,
                    estado: 'ACTIVO',
                    version: 1,
                    creadoEn: new Date(),
                    actualizadoEn: new Date(),
                });

                const encontrado = await repo.buscarPorId(cultivo.id);
                expect(encontrado).not.toBeNull();
                expect(encontrado?.codigo.valor).toBe('YERBA_MATE');
            });

            it('debe verificar si tiene referencias históricas', async () => {
                const repo = new RepositorioCultivosTypeOrm(repoCultivosMock);
                const id = new IdentificadorUuid(randomUUID());
                const tiene = await repo.tieneReferenciasHistoricas(id);
                expect(tiene).toBe(false);
            });
        });

        describe('RepositorioVariedadesTypeOrm', () => {
            it('debe guardar y buscar una variedad', async () => {
                const repo = new RepositorioVariedadesTypeOrm(repoVariedadesMock);
                const variedad = Variedad.crear({
                    id: new IdentificadorUuid(randomUUID()),
                    cultivoId: new IdentificadorUuid(randomUUID()),
                    codigo: CodigoVariedad.crear('CRIOLLA'),
                    nombre: NombreVariedad.crear('Criolla'),
                });

                await repo.guardar(variedad);
                expect(repoVariedadesMock.save).toHaveBeenCalledTimes(1);

                repoVariedadesMock.findOne.mockResolvedValueOnce({
                    id: variedad.id.valor,
                    cultivoId: variedad.cultivoId.valor,
                    codigo: 'CRIOLLA',
                    nombre: 'Criolla',
                    nombreNormalizado: 'criolla',
                    descripcion: null,
                    estado: 'ACTIVO',
                    version: 1,
                    creadoEn: new Date(),
                    actualizadoEn: new Date(),
                });

                const encontrado = await repo.buscarPorId(variedad.id);
                expect(encontrado).not.toBeNull();
                expect(encontrado?.codigo.valor).toBe('CRIOLLA');
            });
        });

        describe('RepositorioPerfilesCultivoTypeOrm', () => {
            it('debe guardar un perfil con su version y campos', async () => {
                const repo = new RepositorioPerfilesCultivoTypeOrm(repoPerfilesMock, repoVersionesMock, repoCamposMock);

                const perfil = PerfilCultivo.crear({
                    id: new IdentificadorUuid(randomUUID()),
                    cultivoId: new IdentificadorUuid(randomUUID()),
                    alcance: AlcancePerfil.BASE,
                    nombre: 'Perfil Base',
                });

                const borrador = perfil.crearBorrador();
                const campo = CampoPerfil.crear({
                    id: new IdentificadorUuid(randomUUID()),
                    versionPerfilId: borrador.id,
                    codigo: CodigoCampoPerfil.crear('ALTURA_PLANTA'),
                    nombre: 'Altura de planta',
                    destino: DestinoCampoPerfil.COSECHA,
                    tipo: TipoCampoPerfil.ENTERO,
                    obligatorio: true,
                });
                borrador.agregarCampo(campo);

                await repo.guardar(perfil);
                expect(repoPerfilesMock.save).toHaveBeenCalledTimes(1);
                expect(repoVersionesMock.save).toHaveBeenCalledTimes(1);
                expect(repoCamposMock.save).toHaveBeenCalledTimes(1);
            });

            it('debe buscar versión por id', async () => {
                const repo = new RepositorioPerfilesCultivoTypeOrm(repoPerfilesMock, repoVersionesMock, repoCamposMock);

                const versionId = new IdentificadorUuid(randomUUID());
                repoVersionesMock.findOne.mockResolvedValueOnce({
                    id: versionId.valor,
                    perfilId: randomUUID(),
                    numero: 1,
                    versionPadreId: null,
                    estado: 'BORRADOR',
                } as VersionPerfilCultivoTypeOrmEntity);

                repoCamposMock.find.mockResolvedValueOnce([]);

                const v = await repo.buscarVersion(versionId);
                expect(v).not.toBeNull();
                expect(v?.id.valor).toBe(versionId.valor);
            });
        });

        describe('RepositorioHabilitacionesTypeOrm', () => {
            it('debe guardar y buscar habilitacion de cultivo y variedad', async () => {
                const repoHabCultivo = new RepositorioHabilitacionesCultivoTypeOrm(repoHabCultivoMock);
                const repoHabVariedad = new RepositorioHabilitacionesVariedadTypeOrm(repoHabVariedadMock);

                const habC = HabilitacionCultivoEmpresa.crear({
                    id: new IdentificadorUuid(randomUUID()),
                    empresaId: new IdentificadorUuid(randomUUID()),
                    cultivoId: new IdentificadorUuid(randomUUID()),
                });

                await repoHabCultivo.guardar(habC);
                expect(repoHabCultivoMock.save).toHaveBeenCalledTimes(1);

                const habV = HabilitacionVariedadEmpresa.crear({
                    id: new IdentificadorUuid(randomUUID()),
                    empresaId: new IdentificadorUuid(randomUUID()),
                    cultivoId: new IdentificadorUuid(randomUUID()),
                    variedadId: new IdentificadorUuid(randomUUID()),
                    cultivoEstaHabilitado: true,
                });

                await repoHabVariedad.guardar(habV);
                expect(repoHabVariedadMock.save).toHaveBeenCalledTimes(1);
            });
        });

        describe('RepositorioEstadosFenologicosTypeOrm', () => {
            it('debe guardar y consultar estados fenológicos', async () => {
                const repo = new RepositorioEstadosFenologicosTypeOrm(repoEstadosMock);
                const ef = EstadoFenologico.crear({
                    id: new IdentificadorUuid(randomUUID()),
                    empresaId: new IdentificadorUuid(randomUUID()),
                    cultivoId: new IdentificadorUuid(randomUUID()),
                    codigo: CodigoEstadoFenologico.crear('BROTACION'),
                    nombre: 'Brotación',
                    orden: OrdenEstadoFenologico.crear(1),
                });

                await repo.guardar(ef);
                expect(repoEstadosMock.save).toHaveBeenCalledTimes(1);

                await repo.guardarMuchos([ef]);
                expect(repoEstadosMock.save).toHaveBeenCalledTimes(2);
            });
        });
    });

    describe('Consultas TypeORM', () => {
        const criterios = new CriteriosPaginacion(10, 0);

        it('debe listar cultivos y consultar cultivo por id', async () => {
            const repoCultivosMock = {
                createQueryBuilder: jest.fn().mockReturnValue({
                    andWhere: jest.fn().mockReturnThis(),
                    orderBy: jest.fn().mockReturnThis(),
                    addOrderBy: jest.fn().mockReturnThis(),
                    skip: jest.fn().mockReturnThis(),
                    take: jest.fn().mockReturnThis(),
                    getManyAndCount: jest.fn().mockResolvedValue([
                        [
                            {
                                id: randomUUID(),
                                codigo: 'TE',
                                nombre: 'Té',
                                estado: EstadoCultivo.ACTIVO,
                            },
                        ],
                        1,
                    ]),
                }),
                findOne: jest.fn().mockResolvedValue({
                    id: '123',
                    codigo: 'TE',
                    nombre: 'Té',
                    descripcion: 'Té negro y verde',
                    estado: EstadoCultivo.ACTIVO,
                }),
                manager: {
                    createQueryBuilder: jest.fn().mockReturnValue({
                        select: jest.fn().mockReturnThis(),
                        from: jest.fn().mockReturnThis(),
                        where: jest.fn().mockReturnThis(),
                        getRawOne: jest.fn().mockResolvedValue({ cnt: '2' }),
                    }),
                },
            } as unknown as jest.Mocked<Repository<CultivoTypeOrmEntity>>;

            const consulta = new ConsultaCultivosTypeOrm(repoCultivosMock);
            const resultado = await consulta.listar(criterios, {
                estado: EstadoCultivo.ACTIVO,
                terminoBusqueda: 'Té',
            });

            expect(resultado.datos).toHaveLength(1);
            expect(resultado.paginacion.total).toBe(1);

            const detalle = await consulta.consultarPorId('123');
            expect(detalle).not.toBeNull();
            expect(detalle?.totalVariedades).toBe(2);
        });

        it('debe listar variedades y consultar por id', async () => {
            const repoVariedadesMock = {
                createQueryBuilder: jest.fn().mockReturnValue({
                    andWhere: jest.fn().mockReturnThis(),
                    orderBy: jest.fn().mockReturnThis(),
                    addOrderBy: jest.fn().mockReturnThis(),
                    skip: jest.fn().mockReturnThis(),
                    take: jest.fn().mockReturnThis(),
                    getManyAndCount: jest.fn().mockResolvedValue([
                        [
                            {
                                id: randomUUID(),
                                cultivoId: randomUUID(),
                                codigo: 'CLONAL',
                                nombre: 'Clonal',
                                estado: EstadoVariedad.ACTIVA,
                            },
                        ],
                        1,
                    ]),
                }),
                findOne: jest.fn().mockResolvedValue({
                    id: 'var-1',
                    cultivoId: 'cult-1',
                    codigo: 'CLONAL',
                    nombre: 'Clonal',
                    descripcion: 'Clon seleccionado',
                    estado: EstadoVariedad.ACTIVA,
                }),
            } as unknown as jest.Mocked<Repository<VariedadTypeOrmEntity>>;

            const consulta = new ConsultaVariedadesTypeOrm(repoVariedadesMock);
            const resultado = await consulta.listar(criterios, {
                cultivoId: 'cult-1',
                estado: EstadoVariedad.ACTIVA,
            });

            expect(resultado.datos).toHaveLength(1);
            const detalle = await consulta.consultarPorId('var-1');
            expect(detalle).not.toBeNull();
            expect(detalle?.codigo).toBe('CLONAL');
        });

        it('debe listar perfiles y consultar detalle y versiones', async () => {
            const repoPerfilMock = {
                createQueryBuilder: jest.fn().mockReturnValue({
                    andWhere: jest.fn().mockReturnThis(),
                    orderBy: jest.fn().mockReturnThis(),
                    addOrderBy: jest.fn().mockReturnThis(),
                    skip: jest.fn().mockReturnThis(),
                    take: jest.fn().mockReturnThis(),
                    getManyAndCount: jest.fn().mockResolvedValue([
                        [
                            {
                                id: 'perf-1',
                                cultivoId: 'cult-1',
                                alcance: AlcancePerfil.BASE,
                                empresaId: null,
                                loteId: null,
                                nombre: 'Perfil Base',
                            },
                        ],
                        1,
                    ]),
                }),
                findOne: jest.fn().mockResolvedValue({
                    id: 'perf-1',
                    cultivoId: 'cult-1',
                    alcance: AlcancePerfil.BASE,
                    empresaId: null,
                    loteId: null,
                    nombre: 'Perfil Base',
                    descripcion: null,
                }),
            } as unknown as jest.Mocked<Repository<PerfilCultivoTypeOrmEntity>>;

            const repoVersionMock = {
                find: jest.fn().mockResolvedValue([
                    {
                        id: 'ver-1',
                        perfilId: 'perf-1',
                        numero: 1,
                        versionPadreId: null,
                        estado: EstadoVersionPerfil.PUBLICADA,
                    },
                ]),
                findOne: jest.fn().mockResolvedValue({
                    id: 'ver-1',
                    perfilId: 'perf-1',
                    numero: 1,
                    versionPadreId: null,
                    estado: EstadoVersionPerfil.PUBLICADA,
                }),
            } as unknown as jest.Mocked<Repository<VersionPerfilCultivoTypeOrmEntity>>;

            const repoCampoMock = {
                find: jest.fn().mockResolvedValue([
                    {
                        id: 'campo-1',
                        versionPerfilId: 'ver-1',
                        codigo: 'KG_COSECHADOS',
                        nombre: 'Kilos Cosechados',
                        descripcion: null,
                        destino: DestinoCampoPerfil.COSECHA,
                        tipo: TipoCampoPerfil.ENTERO,
                        obligatorio: true,
                        orden: 1,
                        activo: true,
                        unidadId: null,
                        validaciones: null,
                    },
                ]),
            } as unknown as jest.Mocked<Repository<CampoPerfilTypeOrmEntity>>;

            const consulta = new ConsultaPerfilesTypeOrm(repoPerfilMock, repoVersionMock, repoCampoMock);
            const resultado = await consulta.listar(criterios);
            expect(resultado.datos).toHaveLength(1);
            expect(resultado.datos[0].versionPublicadaNumero).toBe(1);

            const detalle = await consulta.consultarPorId('perf-1');
            expect(detalle).not.toBeNull();
            expect(detalle?.versiones).toHaveLength(1);
            expect(detalle?.versiones[0].campos).toHaveLength(1);

            const ver = await consulta.consultarVersion('perf-1', 'ver-1');
            expect(ver).not.toBeNull();
            expect(ver?.numero).toBe(1);
        });

        it('debe listar habilitaciones de cultivo y variedad', async () => {
            const repoHabC = {
                createQueryBuilder: jest.fn().mockReturnValue({
                    innerJoin: jest.fn().mockReturnThis(),
                    select: jest.fn().mockReturnThis(),
                    where: jest.fn().mockReturnThis(),
                    andWhere: jest.fn().mockReturnThis(),
                    orderBy: jest.fn().mockReturnThis(),
                    addOrderBy: jest.fn().mockReturnThis(),
                    offset: jest.fn().mockReturnThis(),
                    limit: jest.fn().mockReturnThis(),
                    getCount: jest.fn().mockResolvedValue(1),
                    getRawMany: jest.fn().mockResolvedValue([
                        {
                            id: 'hab-1',
                            empresaId: 'emp-1',
                            cultivoId: 'cult-1',
                            cultivoCodigo: 'YERBA',
                            cultivoNombre: 'Yerba Mate',
                            estado: EstadoHabilitacion.HABILITADA,
                        },
                    ]),
                }),
            } as unknown as jest.Mocked<Repository<HabilitacionCultivoEmpresaTypeOrmEntity>>;

            const repoHabV = {
                createQueryBuilder: jest.fn().mockReturnValue({
                    innerJoin: jest.fn().mockReturnThis(),
                    select: jest.fn().mockReturnThis(),
                    where: jest.fn().mockReturnThis(),
                    andWhere: jest.fn().mockReturnThis(),
                    orderBy: jest.fn().mockReturnThis(),
                    addOrderBy: jest.fn().mockReturnThis(),
                    offset: jest.fn().mockReturnThis(),
                    limit: jest.fn().mockReturnThis(),
                    getCount: jest.fn().mockResolvedValue(1),
                    getRawMany: jest.fn().mockResolvedValue([
                        {
                            id: 'hab-v-1',
                            empresaId: 'emp-1',
                            variedadId: 'var-1',
                            variedadCodigo: 'CRIOLLA',
                            variedadNombre: 'Criolla',
                            cultivoId: 'cult-1',
                            estado: EstadoHabilitacion.HABILITADA,
                        },
                    ]),
                }),
            } as unknown as jest.Mocked<Repository<HabilitacionVariedadEmpresaTypeOrmEntity>>;

            const consulta = new ConsultaHabilitacionesTypeOrm(repoHabC, repoHabV);
            const resC = await consulta.listarCultivosHabilitados(criterios, { empresaId: 'emp-1' });
            expect(resC.datos).toHaveLength(1);
            expect(resC.datos[0].cultivoCodigo).toBe('YERBA');

            const resV = await consulta.listarVariedadesHabilitadas(criterios, { empresaId: 'emp-1' });
            expect(resV.datos).toHaveLength(1);
            expect(resV.datos[0].variedadCodigo).toBe('CRIOLLA');
        });

        it('debe listar y consultar estados fenológicos', async () => {
            const repoEF = {
                createQueryBuilder: jest.fn().mockReturnValue({
                    where: jest.fn().mockReturnThis(),
                    andWhere: jest.fn().mockReturnThis(),
                    orderBy: jest.fn().mockReturnThis(),
                    getMany: jest.fn().mockResolvedValue([
                        {
                            id: 'ef-1',
                            empresaId: 'emp-1',
                            cultivoId: 'cult-1',
                            codigo: 'BROT',
                            nombre: 'Brotación',
                            descripcion: null,
                            orden: 1,
                            estado: EstadoFenologicoEntidad.ACTIVO,
                        },
                    ]),
                }),
                findOne: jest.fn().mockResolvedValue({
                    id: 'ef-1',
                    empresaId: 'emp-1',
                    cultivoId: 'cult-1',
                    codigo: 'BROT',
                    nombre: 'Brotación',
                    descripcion: null,
                    orden: 1,
                    estado: EstadoFenologicoEntidad.ACTIVO,
                }),
            } as unknown as jest.Mocked<Repository<EstadoFenologicoTypeOrmEntity>>;

            const consulta = new ConsultaEstadosFenologicosTypeOrm(repoEF);
            const lista = await consulta.listarPorCultivo({ empresaId: 'emp-1', cultivoId: 'cult-1' });
            expect(lista).toHaveLength(1);
            expect(lista[0].codigo).toBe('BROT');

            const detalle = await consulta.consultarPorId('emp-1', 'ef-1');
            expect(detalle).not.toBeNull();
            expect(detalle?.nombre).toBe('Brotación');
        });
    });
});
