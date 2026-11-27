import { EjecucionLabor } from '../../dominio/entidades/ejecucion-labor.entidad';
import { ParticipacionLabor } from '../../dominio/entidades/participacion-labor.entidad';
import { IntervaloParticipacion } from '../../dominio/entidades/intervalo-participacion.entidad';
import { IntervaloTiempo } from '../../dominio/objetos-valor/intervalo-tiempo.vo';
import { PorcentajeOperativo } from '../../dominio/objetos-valor/porcentaje-operativo.vo';
import { CantidadIndividual } from '../../dominio/objetos-valor/cantidad-individual.vo';
import { ConsumoLabor } from '../../dominio/entidades/consumo-labor.entidad';
import { EvidenciaLabor } from '../../dominio/entidades/evidencia-labor.entidad';
import { EstadoEjecucionLabor, TipoEventoEjecucion, TipoEvidenciaLabor } from '../../dominio/enumeraciones';
import { MapeadorEjecucionLaborTypeOrm } from '../../infraestructura/persistencia/mapeadores/ejecucion-labor-typeorm.mapeador';
import { EjecucionLaborTypeOrmRepositorio } from '../../infraestructura/persistencia/repositorios/ejecucion-labor-typeorm.repositorio';
import { DataSource } from 'typeorm';

describe('T06 - Persistencia TypeORM y Mapeador de EjecucionLabor (Infraestructura)', () => {
    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const campaniaId = '018f3a2b-8c6e-7000-8000-000000000002';
    const tipoLaborId = '018f3a2b-8c6e-7000-8000-000000000003';
    const cuentaId = '018f3a2b-8c6e-7000-8000-000000000004';
    const empleadoId = '018f3a2b-8c6e-7000-8000-000000000005';
    const archivoId = '018f3a2b-8c6e-7000-8000-000000000007';
    const articuloId = '018f3a2b-8c6e-7000-8000-000000000030';
    const almacenId = '018f3a2b-8c6e-7000-8000-000000000031';
    const unidadId = '018f3a2b-8c6e-7000-8000-000000000032';

    describe('MapeadorEjecucionLaborTypeOrm', () => {
        it('debe mapear de dominio a entidad TypeORM y reconstituir a dominio fielmente', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId: '018f3a2b-8c6e-7000-8000-000000000010',
                loteId: '018f3a2b-8c6e-7000-8000-000000000011',
                inicioReal: new Date('2026-11-25T08:00:00.000Z'),
                creadaPorCuentaId: cuentaId,
                evidencias: [
                    EvidenciaLabor.crear({
                        empresaId,
                        archivoId,
                        tipo: TipoEvidenciaLabor.IMAGEN,
                        descripcion: 'Foto campo',
                    }),
                ],
            });

            const participacion = ParticipacionLabor.crear({
                empresaId,
                versionEjecucionId: ejecucion.versionActual.id,
                empleadoId,
                porcentajeOperativo: new PorcentajeOperativo(100),
                cantidadIndividual: new CantidadIndividual(10, unidadId),
                intervalos: [
                    new IntervaloParticipacion({
                        intervalo: new IntervaloTiempo(
                            new Date('2026-11-25T08:00:00.000Z'),
                            new Date('2026-11-25T12:00:00.000Z'),
                        ),
                    }),
                ],
            });

            const consumo = ConsumoLabor.crear({
                empresaId,
                versionEjecucionId: ejecucion.versionActual.id,
                articuloId,
                almacenId,
                cantidad: 5,
                unidadId,
            });

            ejecucion.agregarParticipaciones([participacion]);
            ejecucion.agregarConsumos([consumo]);

            const ormEntity = MapeadorEjecucionLaborTypeOrm.aPersistencia(ejecucion);
            expect(ormEntity.id).toBe(ejecucion.id);
            expect(ormEntity.empresaId).toBe(empresaId);
            expect(ormEntity.campaniaId).toBe(campaniaId);
            expect(ormEntity.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
            expect(ormEntity.versiones).toHaveLength(1);
            expect(ormEntity.versiones[0].participaciones).toHaveLength(1);
            expect(ormEntity.versiones[0].participaciones[0].intervalos).toHaveLength(1);
            expect(ormEntity.versiones[0].consumos).toHaveLength(1);
            expect(ormEntity.eventos.length).toBeGreaterThanOrEqual(2); // CREADA e INICIADA
            expect(ormEntity.evidencias).toHaveLength(1);

            const dominio = MapeadorEjecucionLaborTypeOrm.aDominio(ormEntity);
            expect(dominio.id).toBe(ejecucion.id);
            expect(dominio.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
            expect(dominio.versionActualNumero).toBe(1);
            expect(dominio.versionActual.participaciones).toHaveLength(1);
            expect(dominio.versionActual.participaciones[0].empleadoId).toBe(empleadoId);
            expect(dominio.versionActual.participaciones[0].intervalos).toHaveLength(1);
            expect(dominio.versionActual.consumos).toHaveLength(1);
            expect(dominio.versionActual.consumos[0].cantidad).toBe(5);
            expect(dominio.evidencias).toHaveLength(1);
        });

        it('debe mapear fielmente versiones con corrección, confirmación y anulación', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioReal: new Date('2026-11-25T08:00:00.000Z'),
                creadaPorCuentaId: cuentaId,
            });

            ejecucion.finalizar(cuentaId, new Date('2026-11-25T17:00:00.000Z'));
            ejecucion.confirmar(cuentaId);
            ejecucion.prepararCorreccion(cuentaId, { valor: 'Corrección de insumos' } as any);

            const ormEntity = MapeadorEjecucionLaborTypeOrm.aPersistencia(ejecucion);
            expect(ormEntity.versiones).toHaveLength(2);
            expect(ormEntity.versiones[1].numero).toBe(2);
            expect(ormEntity.versiones[1].estadoVersion).toBe('EN_PREPARACION');
            expect(ormEntity.versiones[1].motivoCambio).toBe('Corrección de insumos');

            const dominio = MapeadorEjecucionLaborTypeOrm.aDominio(ormEntity);
            expect(dominio.versiones).toHaveLength(2);
            expect(dominio.versionEnPreparacion).toBeDefined();
            expect(dominio.versionEnPreparacion?.numero).toBe(2);
        });

        it('debe mapear el motivo de anulación cuando la ejecución es anulada', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioReal: new Date('2026-11-25T08:00:00.000Z'),
                creadaPorCuentaId: cuentaId,
            });

            ejecucion.finalizar(cuentaId, new Date('2026-11-25T17:00:00.000Z'));
            ejecucion.confirmar(cuentaId);
            ejecucion.anular(cuentaId, { valor: 'Labor anulada por cambio de lote' } as any);

            const ormEntity = MapeadorEjecucionLaborTypeOrm.aPersistencia(ejecucion);
            expect(ormEntity.estado).toBe('ANULADA');
            expect(ormEntity.motivoAnulacion).toBe('Labor anulada por cambio de lote');

            const dominio = MapeadorEjecucionLaborTypeOrm.aDominio(ormEntity);
            expect(dominio.estado).toBe(EstadoEjecucionLabor.ANULADA);
            expect(dominio.motivoAnulacion?.valor).toBe('Labor anulada por cambio de lote');
        });
    });

    describe('EjecucionLaborTypeOrmRepositorio', () => {
        let repo: EjecucionLaborTypeOrmRepositorio;
        let mockDataSource: jest.Mocked<DataSource>;
        let mockTypeOrmRepo: any;

        beforeEach(() => {
            mockTypeOrmRepo = {
                findOne: jest.fn(),
                createQueryBuilder: jest.fn(),
            };

            mockDataSource = {
                getRepository: jest.fn().mockReturnValue(mockTypeOrmRepo),
                transaction: jest.fn().mockImplementation(async (cb) => {
                    const manager = {
                        getRepository: jest.fn().mockReturnValue({
                            save: jest.fn().mockResolvedValue({}),
                        }),
                    };
                    return cb(manager);
                }),
            } as any;

            repo = new EjecucionLaborTypeOrmRepositorio(mockDataSource);
        });

        it('debe guardar la ejecución en una transacción', async () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId: '018f3a2b-8c6e-7000-8000-000000000010',
                inicioReal: new Date('2026-11-25T08:00:00.000Z'),
                creadaPorCuentaId: cuentaId,
            });

            await repo.guardar(ejecucion);
            expect(mockDataSource.transaction).toHaveBeenCalled();
        });

        it('debe retornar null cuando no se encuentra la ejecución', async () => {
            mockTypeOrmRepo.findOne.mockResolvedValue(null);
            const resultado = await repo.obtenerPorId(empresaId, 'no-existe');
            expect(resultado).toBeNull();
        });
    });
});
