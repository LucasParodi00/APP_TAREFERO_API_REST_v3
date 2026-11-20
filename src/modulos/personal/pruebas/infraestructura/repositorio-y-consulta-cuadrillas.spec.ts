/* eslint-disable @typescript-eslint/unbound-method */
import { Repository } from 'typeorm';
import { IdentificadorUuid, FechaHoraUtc } from '../../../../comun/dominio';
import { EstadoCuadrilla } from '../../dominio/enumeraciones';
import { CodigoCuadrilla, NombreCuadrilla } from '../../dominio/objetos-valor';
import { Cuadrilla } from '../../dominio/agregados/cuadrilla';
import {
    CuadrillaTypeOrmEntity,
    EmpleadoTypeOrmEntity,
    RepositorioCuadrillasTypeOrm,
    ConsultaCuadrillasTypeOrm,
} from '../../infraestructura/persistencia';

describe('T12 — Infraestructura: Repositorio y Consultas TypeORM de Cuadrillas', () => {
    const empresaIdStr = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empresaUuid = new IdentificadorUuid(empresaIdStr);
    const cuadrillaIdStr = '018f2d5c-9c76-7889-b88d-71b34fa36501';
    const capatazIdStr = '018f2d5c-9c76-7889-b88d-71b34fa365bb';

    let repoTypeOrmMock: jest.Mocked<Repository<CuadrillaTypeOrmEntity>>;
    let repoEmpleadosMock: jest.Mocked<Repository<EmpleadoTypeOrmEntity>>;
    let repositorioCuadrillas: RepositorioCuadrillasTypeOrm;
    let consultaCuadrillas: ConsultaCuadrillasTypeOrm;

    beforeEach(() => {
        repoTypeOrmMock = {
            save: jest.fn().mockResolvedValue(new CuadrillaTypeOrmEntity()),
            findOne: jest.fn().mockResolvedValue(null),
            find: jest.fn().mockResolvedValue([]),
            createQueryBuilder: jest.fn(),
        } as unknown as jest.Mocked<Repository<CuadrillaTypeOrmEntity>>;

        repoEmpleadosMock = {
            find: jest.fn().mockResolvedValue([]),
        } as unknown as jest.Mocked<Repository<EmpleadoTypeOrmEntity>>;

        repositorioCuadrillas = new RepositorioCuadrillasTypeOrm(repoTypeOrmMock);
        consultaCuadrillas = new ConsultaCuadrillasTypeOrm(repoTypeOrmMock, repoEmpleadosMock);
    });

    describe('RepositorioCuadrillasTypeOrm', () => {
        it('debe persistir el agregado Cuadrilla mapeado', async () => {
            const cuadrilla = Cuadrilla.crearNueva({
                id: new IdentificadorUuid(cuadrillaIdStr),
                empresaId: empresaUuid,
                codigo: CodigoCuadrilla.crear('A01'),
                nombre: NombreCuadrilla.crear('Cuadrilla Los Pinos'),
                creadorEmpleadoId: new IdentificadorUuid(capatazIdStr),
                ahora: new FechaHoraUtc('2025-01-01T08:00:00.000Z'),
            });

            await repositorioCuadrillas.guardar(cuadrilla);
            expect(repoTypeOrmMock.save).toHaveBeenCalled();
        });

        it('debe obtener el último ordinal correctamente a partir de los códigos existentes (D-02)', async () => {
            repoTypeOrmMock.find.mockResolvedValue([
                { id: '1', codigo: 'A01' } as CuadrillaTypeOrmEntity,
                { id: '2', codigo: 'A05' } as CuadrillaTypeOrmEntity,
                { id: '3', codigo: 'B02' } as CuadrillaTypeOrmEntity,
            ]);

            const ordinal = await repositorioCuadrillas.obtenerUltimoOrdinal(empresaUuid);
            // B02 es 99 + 2 = 101
            expect(ordinal).toBe(101);
        });

        it('debe devolver 0 si no hay cuadrillas registradas', async () => {
            repoTypeOrmMock.find.mockResolvedValue([]);
            const ordinal = await repositorioCuadrillas.obtenerUltimoOrdinal(empresaUuid);
            expect(ordinal).toBe(0);
        });
    });

    describe('ConsultaCuadrillasTypeOrm', () => {
        it('debe buscar el detalle mapeado de una cuadrilla', async () => {
            const entityMock = new CuadrillaTypeOrmEntity();
            entityMock.id = cuadrillaIdStr;
            entityMock.empresaId = empresaIdStr;
            entityMock.codigo = 'A01';
            entityMock.nombre = 'Cuadrilla Los Pinos';
            entityMock.estado = EstadoCuadrilla.ACTIVA;
            entityMock.creadorEmpleadoId = capatazIdStr;
            entityMock.version = 1;
            entityMock.creadoEn = new Date('2025-01-01T08:00:00Z');
            entityMock.actualizadoEn = new Date('2025-01-01T08:00:00Z');
            entityMock.responsabilidades = [
                {
                    id: 'resp-1',
                    empresaId: empresaIdStr,
                    cuadrillaId: cuadrillaIdStr,
                    capatazEmpleadoId: capatazIdStr,
                    inicio: new Date('2025-01-01T08:00:00Z'),
                    fin: null,
                    asignadaPorCuentaId: capatazIdStr,
                    cuadrilla: entityMock,
                },
            ];
            entityMock.membresias = [
                {
                    id: 'mem-1',
                    empresaId: empresaIdStr,
                    cuadrillaId: cuadrillaIdStr,
                    empleadoId: 'emp-1',
                    inicio: '2025-01-02',
                    fin: null,
                    cuadrilla: entityMock,
                },
            ];
            entityMock.liderazgos = [];

            repoTypeOrmMock.findOne.mockResolvedValue(entityMock);
            repoEmpleadosMock.find.mockResolvedValue([
                {
                    id: 'emp-1',
                    nombre: 'Pedro',
                    apellido: 'González',
                    numeroDocumento: '28111222',
                    telefonoContacto: '+54 376 4556677',
                } as EmpleadoTypeOrmEntity,
            ]);

            const detalle = await consultaCuadrillas.buscarDetallePorId(empresaIdStr, cuadrillaIdStr);

            expect(detalle).not.toBeNull();
            expect(detalle!.codigo).toBe('A01');
            expect(detalle!.capatazResponsableId).toBe(capatazIdStr);
            expect(detalle!.integrantes).toHaveLength(1);
            expect(detalle!.integrantes[0].nombre).toBe('Pedro');
            expect(detalle!.integrantes[0].apellido).toBe('González');
        });

        it('debe obtener la composición actual minimizada', async () => {
            const entityMock = new CuadrillaTypeOrmEntity();
            entityMock.id = cuadrillaIdStr;
            entityMock.empresaId = empresaIdStr;
            entityMock.codigo = 'A01';
            entityMock.nombre = 'Cuadrilla Los Pinos';
            entityMock.estado = EstadoCuadrilla.ACTIVA;
            entityMock.creadorEmpleadoId = capatazIdStr;
            entityMock.version = 1;
            entityMock.creadoEn = new Date('2025-01-01T08:00:00Z');
            entityMock.actualizadoEn = new Date('2025-01-01T08:00:00Z');
            entityMock.responsabilidades = [
                {
                    id: 'resp-1',
                    empresaId: empresaIdStr,
                    cuadrillaId: cuadrillaIdStr,
                    capatazEmpleadoId: capatazIdStr,
                    inicio: new Date('2025-01-01T08:00:00Z'),
                    fin: null,
                    asignadaPorCuentaId: capatazIdStr,
                    cuadrilla: entityMock,
                },
            ];
            entityMock.membresias = [
                {
                    id: 'mem-1',
                    empresaId: empresaIdStr,
                    cuadrillaId: cuadrillaIdStr,
                    empleadoId: 'emp-1',
                    inicio: '2025-01-02',
                    fin: null,
                    cuadrilla: entityMock,
                },
            ];
            entityMock.liderazgos = [
                {
                    id: 'lid-1',
                    empresaId: empresaIdStr,
                    cuadrillaId: cuadrillaIdStr,
                    empleadoId: 'emp-1',
                    inicio: '2025-01-02',
                    fin: null,
                    cuadrilla: entityMock,
                },
            ];

            repoTypeOrmMock.findOne.mockResolvedValue(entityMock);
            repoEmpleadosMock.find.mockResolvedValue([
                {
                    id: 'emp-1',
                    nombre: 'Pedro',
                    apellido: 'González',
                    numeroDocumento: '28111222',
                    telefonoContacto: '+54 376 4556677',
                } as EmpleadoTypeOrmEntity,
            ]);

            const comp = await consultaCuadrillas.obtenerComposicion(empresaIdStr, cuadrillaIdStr);

            expect(comp).not.toBeNull();
            expect(comp!.liderActualId).toBe('emp-1');
            expect(comp!.integrantes[0].esLider).toBe(true);
        });
    });
});
