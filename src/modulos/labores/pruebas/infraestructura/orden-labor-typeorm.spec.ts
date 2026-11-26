import { OrdenLabor } from '../../dominio/entidades/orden-labor.entidad';
import { AsignacionOrden } from '../../dominio/entidades/asignacion-orden.entidad';
import { EvidenciaLabor } from '../../dominio/entidades/evidencia-labor.entidad';
import { AlcanceCuantificado } from '../../dominio/objetos-valor/alcance-cuantificado.vo';
import { EstadoOrdenLabor, PrioridadOrdenLabor, TipoAsignacionOrden, TipoEvidenciaLabor } from '../../dominio/enumeraciones';
import { MapeadorOrdenLaborTypeOrm } from '../../infraestructura/persistencia/mapeadores/orden-labor-typeorm.mapeador';
import { OrdenLaborTypeOrmRepositorio } from '../../infraestructura/persistencia/repositorios/orden-labor-typeorm.repositorio';
import { DataSource } from 'typeorm';

describe('T06 - Persistencia TypeORM y Mapeador de OrdenLabor (Infraestructura)', () => {
    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const campaniaId = '018f3a2b-8c6e-7000-8000-000000000002';
    const tipoLaborId = '018f3a2b-8c6e-7000-8000-000000000003';
    const cuentaId = '018f3a2b-8c6e-7000-8000-000000000004';
    const empleadoId = '018f3a2b-8c6e-7000-8000-000000000005';
    const archivoId = '018f3a2b-8c6e-7000-8000-000000000007';

    describe('MapeadorOrdenLaborTypeOrm', () => {
        it('debe mapear de dominio a entidad TypeORM y viceversa preservando integridad', () => {
            const asig = AsignacionOrden.crear({
                empresaId,
                tipoAsignacion: TipoAsignacionOrden.EMPLEADO,
                empleadoId,
            });

            const ev = EvidenciaLabor.crear({
                empresaId,
                archivoId,
                tipo: TipoEvidenciaLabor.IMAGEN,
                descripcion: 'Foto inicial',
            });

            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId: '018f3a2b-8c6e-7000-8000-000000000010',
                loteId: '018f3a2b-8c6e-7000-8000-000000000011',
                inicioPrevisto: new Date('2026-11-25T08:00:00Z'),
                finPrevisto: new Date('2026-11-25T17:00:00Z'),
                alcanceCuantificado: new AlcanceCuantificado({ superficieEstimadaHectareas: 12.5 }),
                notas: 'Trabajo con tractor',
                prioridad: PrioridadOrdenLabor.ALTA,
                creadaPorCuentaId: cuentaId,
                asignaciones: [asig],
                evidencias: [ev],
            });

            const ormEntity = MapeadorOrdenLaborTypeOrm.aPersistencia(orden);
            expect(ormEntity.id).toBe(orden.id);
            expect(ormEntity.empresaId).toBe(empresaId);
            expect(ormEntity.campaniaId).toBe(campaniaId);
            expect(ormEntity.estado).toBe(EstadoOrdenLabor.BORRADOR);
            expect(ormEntity.asignaciones).toHaveLength(1);
            expect(ormEntity.evidencias).toHaveLength(1);

            const dominioReconstituido = MapeadorOrdenLaborTypeOrm.aDominio(ormEntity);
            expect(dominioReconstituido.id).toBe(orden.id);
            expect(dominioReconstituido.campaniaId).toBe(campaniaId);
            expect(dominioReconstituido.tipoLaborId).toBe(tipoLaborId);
            expect(dominioReconstituido.asignaciones).toHaveLength(1);
            expect(dominioReconstituido.asignaciones[0].empleadoId).toBe(empleadoId);
            expect(dominioReconstituido.evidencias).toHaveLength(1);
            expect(dominioReconstituido.evidencias[0].archivoId).toBe(archivoId);
            expect(dominioReconstituido.alcanceCuantificado?.superficieEstimadaHectareas).toBe(12.5);
        });
    });

    describe('OrdenLaborTypeOrmRepositorio', () => {
        let repoMock: any;
        let dataSourceMock: any;
        let repositorio: OrdenLaborTypeOrmRepositorio;

        beforeEach(() => {
            repoMock = {
                findOne: jest.fn(),
                createQueryBuilder: jest.fn(),
            };

            dataSourceMock = {
                getRepository: jest.fn().mockReturnValue(repoMock),
                transaction: jest.fn().mockImplementation((cb) => {
                    const managerMock = {
                        getRepository: jest.fn().mockReturnValue({
                            delete: jest.fn().mockResolvedValue(undefined),
                            save: jest.fn().mockResolvedValue(undefined),
                        }),
                    };
                    return cb(managerMock);
                }),
            };

            repositorio = new OrdenLaborTypeOrmRepositorio(dataSourceMock);
        });

        it('debe guardar una Orden de Labor dentro de una transacción', async () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioPrevisto: new Date(),
                creadaPorCuentaId: cuentaId,
            });

            await repositorio.guardar(orden);
            expect(dataSourceMock.transaction).toHaveBeenCalled();
        });

        it('debe obtener por id retornando null si no existe', async () => {
            repoMock.findOne.mockResolvedValueOnce(null);
            const resultado = await repositorio.obtenerPorId(empresaId, 'no-existe');
            expect(resultado).toBeNull();
        });
    });
});
