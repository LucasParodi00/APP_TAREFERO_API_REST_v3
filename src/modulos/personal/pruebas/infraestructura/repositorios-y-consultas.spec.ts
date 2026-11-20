/* eslint-disable @typescript-eslint/unbound-method */
import { Repository, SelectQueryBuilder } from 'typeorm';
import { randomUUID } from 'crypto';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { CriteriosPaginacion } from '../../../../comun/aplicacion';
import { TipoDocumento, EstadoEmpleado, TipoIndisponibilidad } from '../../dominio/enumeraciones';
import { Empleado } from '../../dominio/agregados/empleado';
import { RestriccionOperativa } from '../../dominio/agregados/restriccion-operativa';
import { Indisponibilidad } from '../../dominio/agregados/indisponibilidad';
import {
    DocumentoIdentidad,
    NombrePersona,
    ApellidoPersona,
    TelefonoContacto,
    MensajeOperativo,
} from '../../dominio/objetos-valor';
import {
    EmpleadoTypeOrmEntity,
    RestriccionOperativaTypeOrmEntity,
    IndisponibilidadTypeOrmEntity,
    RepositorioEmpleadosTypeOrm,
    RepositorioRestriccionesOperativasTypeOrm,
    RepositorioIndisponibilidadesTypeOrm,
    ConsultaEmpleadosTypeOrm,
    ConsultaNovedadesTypeOrm,
} from '../../infraestructura/persistencia';

describe('T10 — Infraestructura: Repositorios y Consultas TypeORM de Personal', () => {
    const empresaIdStr = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empresaUuid = new IdentificadorUuid(empresaIdStr);
    const empleadoIdStr = randomUUID();
    const empleadoUuid = new IdentificadorUuid(empleadoIdStr);

    let repoEmpleadoTypeOrmMock: jest.Mocked<Repository<EmpleadoTypeOrmEntity>>;
    let repoRestriccionTypeOrmMock: jest.Mocked<Repository<RestriccionOperativaTypeOrmEntity>>;
    let repoIndisponibilidadTypeOrmMock: jest.Mocked<Repository<IndisponibilidadTypeOrmEntity>>;

    beforeEach(() => {
        repoEmpleadoTypeOrmMock = {
            save: jest.fn().mockResolvedValue(new EmpleadoTypeOrmEntity()),
            findOne: jest.fn().mockResolvedValue(null),
            count: jest.fn().mockResolvedValue(0),
            createQueryBuilder: jest.fn(),
        } as unknown as jest.Mocked<Repository<EmpleadoTypeOrmEntity>>;

        repoRestriccionTypeOrmMock = {
            save: jest.fn().mockResolvedValue(new RestriccionOperativaTypeOrmEntity()),
            findOne: jest.fn().mockResolvedValue(null),
            find: jest.fn().mockResolvedValue([]),
        } as unknown as jest.Mocked<Repository<RestriccionOperativaTypeOrmEntity>>;

        repoIndisponibilidadTypeOrmMock = {
            save: jest.fn().mockResolvedValue(new IndisponibilidadTypeOrmEntity()),
            findOne: jest.fn().mockResolvedValue(null),
            find: jest.fn().mockResolvedValue([]),
        } as unknown as jest.Mocked<Repository<IndisponibilidadTypeOrmEntity>>;
    });

    describe('RepositorioEmpleadosTypeOrm', () => {
        it('debe guardar un Empleado', async () => {
            const repo = new RepositorioEmpleadosTypeOrm(repoEmpleadoTypeOrmMock);
            const empleado = Empleado.crearNuevo({
                id: empleadoUuid,
                empresaId: empresaUuid,
                documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
                nombre: NombrePersona.crear('Juan'),
                apellido: ApellidoPersona.crear('Pérez'),
                telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
                fechaInicioLaboral: new FechaCivil('2026-01-01'),
            });

            await repo.guardar(empleado);
            expect(repoEmpleadoTypeOrmMock.save).toHaveBeenCalledTimes(1);
        });

        it('debe buscar por id y retornar null si no existe', async () => {
            const repo = new RepositorioEmpleadosTypeOrm(repoEmpleadoTypeOrmMock);
            const resultado = await repo.buscarPorId(empresaUuid, empleadoUuid);
            expect(resultado).toBeNull();
            expect(repoEmpleadoTypeOrmMock.findOne).toHaveBeenCalledWith({
                where: { id: empleadoIdStr, empresaId: empresaIdStr },
                relations: { periodosLaborales: true, contactosEmergencia: true, licencias: true },
            });
        });

        it('debe buscar por documento y retornar null si no existe', async () => {
            const repo = new RepositorioEmpleadosTypeOrm(repoEmpleadoTypeOrmMock);
            const resultado = await repo.buscarPorDocumento(empresaUuid, TipoDocumento.DNI, '30123456');
            expect(resultado).toBeNull();
            expect(repoEmpleadoTypeOrmMock.findOne).toHaveBeenCalledWith({
                where: { empresaId: empresaIdStr, tipoDocumento: TipoDocumento.DNI, numeroDocumento: '30123456' },
                relations: { periodosLaborales: true, contactosEmergencia: true, licencias: true },
            });
        });

        it('debe contar Empleados activos filtrando por empresaId y estado ACTIVO', async () => {
            repoEmpleadoTypeOrmMock.count.mockResolvedValue(3);
            const repo = new RepositorioEmpleadosTypeOrm(repoEmpleadoTypeOrmMock);

            const total = await repo.contarActivos(empresaUuid);
            expect(total).toBe(3);
            expect(repoEmpleadoTypeOrmMock.count).toHaveBeenCalledWith({
                where: { empresaId: empresaIdStr, estado: EstadoEmpleado.ACTIVO },
            });
        });
    });

    describe('RepositorioRestriccionesOperativasTypeOrm y RepositorioIndisponibilidadesTypeOrm', () => {
        it('debe guardar y buscar restricciones operativas', async () => {
            const repo = new RepositorioRestriccionesOperativasTypeOrm(repoRestriccionTypeOrmMock);
            const restriccion = RestriccionOperativa.crearNueva({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: empresaUuid,
                empleadoId: empleadoUuid,
                tipo: 'Salud',
                inicio: new FechaCivil('2026-02-01'),
                mensajeOperativo: MensajeOperativo.crear('Liviano'),
            });

            await repo.guardar(restriccion);
            expect(repoRestriccionTypeOrmMock.save).toHaveBeenCalledTimes(1);

            const buscado = await repo.buscarPorId(empresaUuid, restriccion.id);
            expect(buscado).toBeNull();
        });

        it('debe guardar y buscar indisponibilidades', async () => {
            const repo = new RepositorioIndisponibilidadesTypeOrm(repoIndisponibilidadTypeOrmMock);
            const indisp = Indisponibilidad.crearNueva({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: empresaUuid,
                empleadoId: empleadoUuid,
                tipo: TipoIndisponibilidad.VACACIONES,
                inicio: new FechaCivil('2026-03-01'),
                fin: new FechaCivil('2026-03-15'),
                mensajeOperativo: MensajeOperativo.crear('Vacaciones'),
            });

            await repo.guardar(indisp);
            expect(repoIndisponibilidadTypeOrmMock.save).toHaveBeenCalledTimes(1);

            const buscado = await repo.buscarPorId(empresaUuid, indisp.id);
            expect(buscado).toBeNull();
        });
    });

    describe('ConsultaEmpleadosTypeOrm', () => {
        it('debe buscar detalle por id y retornar null si no existe', async () => {
            const consulta = new ConsultaEmpleadosTypeOrm(repoEmpleadoTypeOrmMock);
            const detalle = await consulta.buscarDetallePorId(empresaIdStr, empleadoIdStr);
            expect(detalle).toBeNull();
        });

        it('debe listar empleados con paginador y filtros', async () => {
            const mockQb = {
                where: jest.fn().mockReturnThis(),
                andWhere: jest.fn().mockReturnThis(),
                orderBy: jest.fn().mockReturnThis(),
                addOrderBy: jest.fn().mockReturnThis(),
                skip: jest.fn().mockReturnThis(),
                take: jest.fn().mockReturnThis(),
                getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
            } as unknown as SelectQueryBuilder<EmpleadoTypeOrmEntity>;

            repoEmpleadoTypeOrmMock.createQueryBuilder.mockReturnValue(mockQb);

            const consulta = new ConsultaEmpleadosTypeOrm(repoEmpleadoTypeOrmMock);
            const criterios = CriteriosPaginacion.crear({ desplazamiento: 0, limite: 10 });
            const resultado = await consulta.listar(empresaIdStr, criterios, {
                estado: EstadoEmpleado.ACTIVO,
                terminoBusqueda: 'Pérez',
            });

            expect(resultado.datos).toEqual([]);
            expect(resultado.paginacion.total).toBe(0);
            expect(mockQb.where).toHaveBeenCalledWith('e.empresaId = :empresaId', { empresaId: empresaIdStr });
            expect(mockQb.andWhere).toHaveBeenCalledWith('e.estado = :estado', { estado: EstadoEmpleado.ACTIVO });
        });
    });

    describe('ConsultaNovedadesTypeOrm', () => {
        it('debe listar restricciones e indisponibilidades por empleado', async () => {
            const consulta = new ConsultaNovedadesTypeOrm(repoRestriccionTypeOrmMock, repoIndisponibilidadTypeOrmMock);

            const restricciones = await consulta.listarRestriccionesPorEmpleado(empresaIdStr, empleadoIdStr);
            const indisponibilidades = await consulta.listarIndisponibilidadesPorEmpleado(empresaIdStr, empleadoIdStr);

            expect(restricciones).toEqual([]);
            expect(indisponibilidades).toEqual([]);
            expect(repoRestriccionTypeOrmMock.find).toHaveBeenCalledWith({
                where: { empresaId: empresaIdStr, empleadoId: empleadoIdStr },
                order: { inicio: 'DESC' },
            });
        });

        it('debe buscar restricción e indisponibilidad por id', async () => {
            const consulta = new ConsultaNovedadesTypeOrm(repoRestriccionTypeOrmMock, repoIndisponibilidadTypeOrmMock);

            const r = await consulta.buscarRestriccionPorId(empresaIdStr, randomUUID());
            const i = await consulta.buscarIndisponibilidadPorId(empresaIdStr, randomUUID());

            expect(r).toBeNull();
            expect(i).toBeNull();
        });
    });
});
