import { TipoLabor } from '../../dominio/entidades/tipo-labor.entidad';
import { MagnitudConfiguracion } from '../../dominio/entidades/magnitud-configuracion.entidad';
import { CodigoTipoLabor } from '../../dominio/objetos-valor/codigo-tipo-labor.vo';
import { NombreTipoLabor } from '../../dominio/objetos-valor/nombre-tipo-labor.vo';
import { EstadoTipoLabor, TipoContextoRequerido, TipoMagnitud } from '../../dominio/enumeraciones';
import { MapeadorTipoLaborTypeOrm } from '../../infraestructura/persistencia/mapeadores/tipo-labor-typeorm.mapeador';
import { TipoLaborTypeOrmRepositorio } from '../../infraestructura/persistencia/repositorios/tipo-labor-typeorm.repositorio';
import { DataSource } from 'typeorm';

describe('T06 - Persistencia TypeORM y Mapeador (Infraestructura)', () => {
    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const unidadSuperficie = '01a20d79-0207-729e-9f80-f4164702bb85';

    describe('MapeadorTipoLaborTypeOrm', () => {
        it('debe mapear de dominio a entidad TypeORM y viceversa preservando integridad', () => {
            const mag = MagnitudConfiguracion.crear({
                tipoMagnitud: TipoMagnitud.SUPERFICIE,
                unidadId: unidadSuperficie,
                requeridaParaConfirmar: true,
                permiteAtribucionIndividual: false,
            });

            const tipo = TipoLabor.crear({
                empresaId,
                codigo: new CodigoTipoLabor('COSECHA_MEC'),
                nombre: new NombreTipoLabor('Cosecha Mecanizada'),
                descripcion: 'Uso de cosechadora autopropulsada',
                contextosRequeridos: [TipoContextoRequerido.LOTE, TipoContextoRequerido.IMPLANTACION],
                magnitudes: [mag],
            });

            const ormEntity = MapeadorTipoLaborTypeOrm.aPersistencia(tipo);
            expect(ormEntity.id).toBe(tipo.id);
            expect(ormEntity.empresaId).toBe(empresaId);
            expect(ormEntity.codigo).toBe('COSECHA_MEC');
            expect(ormEntity.nombre).toBe('Cosecha Mecanizada');
            expect(ormEntity.contextosRequeridos).toHaveLength(2);
            expect(ormEntity.magnitudes).toHaveLength(1);
            expect(ormEntity.magnitudes[0].unidadId).toBe(unidadSuperficie);

            const dominioReconstituido = MapeadorTipoLaborTypeOrm.aDominio(ormEntity);
            expect(dominioReconstituido.id).toBe(tipo.id);
            expect(dominioReconstituido.codigo.valor).toBe('COSECHA_MEC');
            expect(dominioReconstituido.nombre.valor).toBe('Cosecha Mecanizada');
            expect(dominioReconstituido.magnitudes).toHaveLength(1);
            expect(dominioReconstituido.magnitudes[0].unidadId).toBe(unidadSuperficie);
        });
    });

    describe('TipoLaborTypeOrmRepositorio', () => {
        let repoMock: any;
        let dataSourceMock: any;
        let repositorio: TipoLaborTypeOrmRepositorio;

        beforeEach(() => {
            repoMock = {
                findOne: jest.fn(),
                createQueryBuilder: jest.fn(),
            };

            dataSourceMock = {
                getRepository: jest.fn().mockReturnValue(repoMock),
                transaction: jest.fn().mockImplementation(async (cb) => {
                    const managerMock = {
                        getRepository: jest.fn().mockReturnValue({
                            delete: jest.fn().mockResolvedValue(undefined),
                            save: jest.fn().mockResolvedValue(undefined),
                        }),
                    };
                    return cb(managerMock);
                }),
            };

            repositorio = new TipoLaborTypeOrmRepositorio(dataSourceMock as DataSource);
        });

        it('debe guardar un TipoLabor ejecutando transacción y eliminando magnitudes previas', async () => {
            const tipo = TipoLabor.crear({
                empresaId,
                codigo: new CodigoTipoLabor('PODA'),
                nombre: new NombreTipoLabor('Poda'),
                contextosRequeridos: [],
                magnitudes: [],
            });

            await repositorio.guardar(tipo);
            expect(dataSourceMock.transaction).toHaveBeenCalledTimes(1);
        });

        it('debe buscar por código normalizado', async () => {
            const qbMock: any = {
                leftJoinAndSelect: jest.fn().mockReturnThis(),
                where: jest.fn().mockReturnThis(),
                andWhere: jest.fn().mockReturnThis(),
                getOne: jest.fn().mockResolvedValue(null),
            };
            repoMock.createQueryBuilder.mockReturnValue(qbMock);

            const res = await repositorio.buscarPorCodigo(empresaId, 'poda');
            expect(res).toBeNull();
            expect(qbMock.where).toHaveBeenCalledWith('t.empresa_id = :empresaId', { empresaId });
        });
    });
});
