import { Repository } from 'typeorm';
import { RepositorioAsignacionesTerritorialesTypeOrm } from '../../infraestructura/persistencia/typeorm/repositorios/repositorio-asignaciones-territoriales.typeorm';
import { ConsultaAsignacionesTerritorialesTypeOrm } from '../../infraestructura/persistencia/typeorm/consultas/consulta-asignaciones-territoriales.typeorm';
import { AsignacionTerritorialCapatazTypeOrmEntity } from '../../infraestructura/persistencia/typeorm/entidades/asignacion-territorial-capataz.typeorm-entity';
import { AsignacionTerritorialCapataz } from '../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';

describe('T09 — Repositorio y Consultas TypeORM de Asignaciones (ACC-BR-025, ACC-BR-028, ACC-BR-029)', () => {
    const EMPRESA_ID = '01933b45-1234-7000-8000-000000000001';
    const CUENTA_ID = '01933b45-1234-7000-8000-000000000002';
    const CHACRA_ID = '01933b45-1234-7000-8000-000000000003';
    const ASIGNACION_ID = '01933b45-1234-7000-8000-000000000004';

    let repositoryMock: jest.Mocked<Repository<AsignacionTerritorialCapatazTypeOrmEntity>>;
    let repo: RepositorioAsignacionesTerritorialesTypeOrm;
    let consulta: ConsultaAsignacionesTerritorialesTypeOrm;

    const crearEntidadTypeOrm = (estado = 'ACTIVA', version = 1): AsignacionTerritorialCapatazTypeOrmEntity => {
        const entity = new AsignacionTerritorialCapatazTypeOrmEntity();
        entity.id = ASIGNACION_ID;
        entity.empresaId = EMPRESA_ID;
        entity.cuentaEmpresaId = CUENTA_ID;
        entity.chacraId = CHACRA_ID;
        entity.estado = estado;
        entity.version = version;
        entity.creadoEn = new Date();
        entity.actualizadoEn = new Date();
        return entity;
    };

    beforeEach(() => {
        repositoryMock = {
            save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
            findOne: jest.fn().mockResolvedValue(null),
            find: jest.fn().mockResolvedValue([]),
            findAndCount: jest.fn().mockResolvedValue([[], 0]),
            count: jest.fn().mockResolvedValue(0),
        } as unknown as jest.Mocked<Repository<AsignacionTerritorialCapatazTypeOrmEntity>>;

        repo = new RepositorioAsignacionesTerritorialesTypeOrm(repositoryMock);
        consulta = new ConsultaAsignacionesTerritorialesTypeOrm(repositoryMock);
    });

    describe('RepositorioAsignacionesTerritorialesTypeOrm', () => {
        it('guardar debe transformar el agregado y persistirlo', async () => {
            const agregado = AsignacionTerritorialCapataz.crear({
                id: ASIGNACION_ID,
                empresaId: EMPRESA_ID,
                cuentaEmpresaId: CUENTA_ID,
                chacraId: CHACRA_ID,
            });

            await repo.guardar(agregado);

            expect(repositoryMock.save).toHaveBeenCalledTimes(1);
            const guardado = repositoryMock.save.mock.calls[0][0];
            expect(guardado.id).toBe(ASIGNACION_ID);
            expect(guardado.empresaId).toBe(EMPRESA_ID);
            expect(guardado.estado).toBe('ACTIVA');
            expect(guardado.version).toBe(1);
        });

        it('buscarPorId debe consultar por id y empresaId y reconstruir el agregado', async () => {
            repositoryMock.findOne.mockResolvedValueOnce(crearEntidadTypeOrm());

            const resultado = await repo.buscarPorId(ASIGNACION_ID, EMPRESA_ID);

            expect(repositoryMock.findOne).toHaveBeenCalledWith({
                where: { id: ASIGNACION_ID, empresaId: EMPRESA_ID },
            });
            expect(resultado).not.toBeNull();
            expect(resultado?.id).toBe(ASIGNACION_ID);
            expect(resultado?.estado).toBe(EstadoAsignacionTerritorial.ACTIVA);
        });

        it('buscarPorCuentaYChacra debe consultar por par y empresaId', async () => {
            repositoryMock.findOne.mockResolvedValueOnce(crearEntidadTypeOrm());

            const resultado = await repo.buscarPorCuentaYChacra(CUENTA_ID, CHACRA_ID, EMPRESA_ID);

            expect(repositoryMock.findOne).toHaveBeenCalledWith({
                where: { cuentaEmpresaId: CUENTA_ID, chacraId: CHACRA_ID, empresaId: EMPRESA_ID },
            });
            expect(resultado).not.toBeNull();
            expect(resultado?.id).toBe(ASIGNACION_ID);
        });
    });

    describe('ConsultaAsignacionesTerritorialesTypeOrm', () => {
        it('consultarPorId debe permitir filtrar por cuenta para scope de Capataz (ACC-BR-029)', async () => {
            repositoryMock.findOne.mockResolvedValueOnce(crearEntidadTypeOrm());

            const resultado = await consulta.consultarPorId(EMPRESA_ID, ASIGNACION_ID, CUENTA_ID);

            expect(repositoryMock.findOne).toHaveBeenCalledWith({
                where: { id: ASIGNACION_ID, empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_ID },
            });
            expect(resultado?.id).toBe(ASIGNACION_ID);
        });

        it('listar debe aplicar filtros, orden determinista y paginación (D-07)', async () => {
            repositoryMock.findAndCount.mockResolvedValueOnce([[crearEntidadTypeOrm()], 1]);

            const resultado = await consulta.listar(EMPRESA_ID, {
                limite: 10,
                desplazamiento: 20,
                cuentaEmpresaId: CUENTA_ID,
                estado: EstadoAsignacionTerritorial.ACTIVA,
                ordenarPor: 'creadoEn',
                direccionOrden: 'ASC',
            });

            expect(repositoryMock.findAndCount).toHaveBeenCalledWith({
                where: {
                    empresaId: EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    estado: EstadoAsignacionTerritorial.ACTIVA,
                },
                order: {
                    creadoEn: 'ASC',
                    id: 'ASC',
                },
                skip: 20,
                take: 10,
            });
            expect(resultado.datos.length).toBe(1);
            expect(resultado.paginacion.total).toBe(1);
        });

        it('resolverChacrasActivas debe consultar solo asignaciones activas ordenadas (D-02)', async () => {
            const e1 = new AsignacionTerritorialCapatazTypeOrmEntity();
            e1.chacraId = 'chacra-b';
            const e2 = new AsignacionTerritorialCapatazTypeOrmEntity();
            e2.chacraId = 'chacra-a';

            repositoryMock.find.mockResolvedValueOnce([e2, e1]);

            const chacras = await consulta.resolverChacrasActivas(EMPRESA_ID, CUENTA_ID);

            expect(repositoryMock.find).toHaveBeenCalledWith({
                select: { chacraId: true },
                where: {
                    empresaId: EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    estado: EstadoAsignacionTerritorial.ACTIVA,
                },
                order: { chacraId: 'ASC' },
            });
            expect(chacras).toEqual(['chacra-a', 'chacra-b']);
        });

        it('resolverChacrasActivas devuelve selección vacía explícita si no hay registros', async () => {
            repositoryMock.find.mockResolvedValueOnce([]);

            const chacras = await consulta.resolverChacrasActivas(EMPRESA_ID, CUENTA_ID);

            expect(chacras).toEqual([]);
        });
    });
});
