import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import {
    ImplantacionTypeOrmEntity,
    CampanaTypeOrmEntity,
    CicloProductivoTypeOrmEntity,
} from '../../infraestructura/persistencia/typeorm/entidades';
import {
    RepositorioImplantacionesTypeOrm,
    RepositorioCampanasTypeOrm,
    RepositorioCiclosProductivosTypeOrm,
} from '../../infraestructura/persistencia/typeorm/repositorios';
import {
    ConsultaImplantacionesTypeOrm,
    ConsultaCampanasTypeOrm,
    ConsultaCiclosProductivosTypeOrm,
} from '../../infraestructura/persistencia/typeorm/consultas';
import { AdaptadorServicioLotesTerritorio } from '../../infraestructura/adaptadores/adaptador-servicio-lotes-territorio';
import { Implantacion, Campana } from '../../dominio/agregados';
import { CicloProductivo } from '../../dominio/entidades';
import { SuperficieHectareas, FechaImplantacion, NombreCampana, PeriodoCampana } from '../../dominio/objetos-valor';

describe('T11 — Repositorios y consultas TypeORM para Implantaciones, Campañas y Ciclos', () => {
    describe('RepositorioImplantacionesTypeOrm', () => {
        let repo: RepositorioImplantacionesTypeOrm;
        let mockOrmRepo: Partial<Repository<ImplantacionTypeOrmEntity>>;

        beforeEach(() => {
            mockOrmRepo = {
                save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
                findOne: jest.fn(),
                find: jest.fn(),
            };
            repo = new RepositorioImplantacionesTypeOrm(mockOrmRepo as Repository<ImplantacionTypeOrmEntity>);
        });

        it('guarda una implantación correctamente mapeada', async () => {
            const imp = Implantacion.registrar({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(randomUUID()),
                loteId: new IdentificadorUuid(randomUUID()),
                cultivoId: new IdentificadorUuid(randomUUID()),
                superficieHectareas: SuperficieHectareas.crear(10),
                fechaImplantacion: FechaImplantacion.crear('2026-01-01'),
            });

            await repo.guardar(imp);
            expect(mockOrmRepo.save).toHaveBeenCalled();
        });

        it('busca por ID y empresa', async () => {
            const id = randomUUID();
            const empresaId = randomUUID();
            const entity = new ImplantacionTypeOrmEntity();
            entity.id = id;
            entity.empresaId = empresaId;
            entity.loteId = randomUUID();
            entity.cultivoId = randomUUID();
            entity.variedadId = null;
            entity.superficieHectareas = 10;
            entity.sector = null;
            entity.sectorNormalizado = null;
            entity.fechaImplantacion = '2026-01-01';
            entity.estado = 'ACTIVA';
            entity.fechaFinalizacion = null;
            entity.motivoFinalizacion = null;
            entity.version = 1;
            entity.creadoEn = new Date();
            entity.actualizadoEn = new Date();

            mockOrmRepo.findOne = jest.fn().mockResolvedValue(entity);

            const res = await repo.buscarPorIdYEmpresa(new IdentificadorUuid(id), new IdentificadorUuid(empresaId));
            expect(res).not.toBeNull();
            expect(res?.id.valor).toBe(id);
        });
    });

    describe('RepositorioCampanasTypeOrm', () => {
        let repo: RepositorioCampanasTypeOrm;
        let mockOrmRepo: Partial<Repository<CampanaTypeOrmEntity>>;

        beforeEach(() => {
            mockOrmRepo = {
                save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
                findOne: jest.fn(),
                createQueryBuilder: jest.fn().mockReturnValue({
                    where: jest.fn().mockReturnThis(),
                    andWhere: jest.fn().mockReturnThis(),
                    getCount: jest.fn().mockResolvedValue(1),
                }),
            };
            repo = new RepositorioCampanasTypeOrm(mockOrmRepo as Repository<CampanaTypeOrmEntity>);
        });

        it('guarda una campaña mapeada con alcances y ciclos', async () => {
            const campana = Campana.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(randomUUID()),
                nombre: NombreCampana.crear('Campaña 2026'),
                periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
            });

            await repo.guardar(campana);
            expect(mockOrmRepo.save).toHaveBeenCalled();
        });

        it('verifica existencia de nombre en empresa', async () => {
            const existe = await repo.existeNombreEnEmpresa('campaña 2026', new IdentificadorUuid(randomUUID()));
            expect(existe).toBe(true);
        });
    });

    describe('RepositorioCiclosProductivosTypeOrm', () => {
        let repo: RepositorioCiclosProductivosTypeOrm;
        let mockOrmRepo: Partial<Repository<CicloProductivoTypeOrmEntity>>;

        beforeEach(() => {
            mockOrmRepo = {
                save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
                findOne: jest.fn(),
                find: jest.fn().mockResolvedValue([]),
            };
            repo = new RepositorioCiclosProductivosTypeOrm(mockOrmRepo as Repository<CicloProductivoTypeOrmEntity>);
        });

        it('guarda un ciclo productivo', async () => {
            const ciclo = CicloProductivo.crear({
                id: new IdentificadorUuid(randomUUID()),
                campanaId: new IdentificadorUuid(randomUUID()),
                implantacionId: new IdentificadorUuid(randomUUID()),
                loteId: new IdentificadorUuid(randomUUID()),
                fechaInicio: '2026-01-01',
            });

            await repo.guardar(ciclo);
            expect(mockOrmRepo.save).toHaveBeenCalled();
        });
    });

    describe('AdaptadorServicioLotesTerritorio', () => {
        it('debe obtener y mapear lote activo de la empresa', async () => {
            const mockResolvedor = {
                resolverPorId: jest.fn().mockResolvedValue({
                    id: 'lote-1',
                    empresaId: 'emp-1',
                    chacraId: 'cha-1',
                    codigo: 'L1',
                    estado: 'ACTIVO',
                    superficieOficialHectareas: 25.5,
                }),
            };

            const adaptador = new AdaptadorServicioLotesTerritorio(mockResolvedor as any);
            const lote = await adaptador.obtenerLote('lote-1', 'emp-1');

            expect(lote).not.toBeNull();
            expect(lote?.activo).toBe(true);
            expect(lote?.superficieOficialHectareas).toBe(25.5);
        });

        it('debe devolver null si el lote pertenece a otra empresa', async () => {
            const mockResolvedor = {
                resolverPorId: jest.fn().mockResolvedValue({
                    id: 'lote-1',
                    empresaId: 'otra-empresa',
                    estado: 'ACTIVO',
                }),
            };

            const adaptador = new AdaptadorServicioLotesTerritorio(mockResolvedor as any);
            const lote = await adaptador.obtenerLote('lote-1', 'emp-1');

            expect(lote).toBeNull();
        });
    });
});
