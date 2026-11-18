import { QueryRunner, Table, TableUnique, TableForeignKey, TableIndex } from 'typeorm';
import { CrearTablaAsignacionesTerritorialesCapataz1731931200000 } from '../../../../../migraciones/identidad-acceso/1731931200000-CrearTablaAsignacionesTerritorialesCapataz';
import { AsignacionTerritorialCapataz } from '../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { MapeadorAsignacionTerritorialTypeOrm } from '../../infraestructura/persistencia/typeorm/mapeadores/mapeador-asignacion-territorial.typeorm';

describe('T08 — Persistencia TypeORM y Migración de Asignaciones Territoriales (ACC-ENT-006, D-06)', () => {
    let migracion: CrearTablaAsignacionesTerritorialesCapataz1731931200000;
    let queryRunner: jest.Mocked<QueryRunner>;

    beforeEach(() => {
        migracion = new CrearTablaAsignacionesTerritorialesCapataz1731931200000();
        queryRunner = {
            createTable: jest.fn().mockResolvedValue(undefined),
            createUniqueConstraint: jest.fn().mockResolvedValue(undefined),
            createForeignKey: jest.fn().mockResolvedValue(undefined),
            createIndex: jest.fn().mockResolvedValue(undefined),
            dropTable: jest.fn().mockResolvedValue(undefined),
            query: jest.fn().mockResolvedValue([]),
        } as unknown as jest.Mocked<QueryRunner>;
    });

    it('ejecuta UP creando tabla asignaciones_territoriales_capataz, unicidad, FK interna, checks e índices (D-06)', async () => {
        await migracion.up(queryRunner);

        // 1. Creación de tabla
        expect(queryRunner.createTable).toHaveBeenCalledTimes(1);
        const tabla = queryRunner.createTable.mock.calls[0][0] as Table;
        expect(tabla.name).toBe('asignaciones_territoriales_capataz');

        const nombresColumnas = tabla.columns.map((c) => c.name);
        expect(nombresColumnas).toEqual([
            'id',
            'empresa_id',
            'cuenta_empresa_id',
            'chacra_id',
            'estado',
            'version',
            'creado_en',
            'actualizado_en',
        ]);

        // 2. Unicidad del par cuenta-chacra por empresa (ACC-BR-025)
        expect(queryRunner.createUniqueConstraint).toHaveBeenCalledTimes(1);
        const uniqueConstraint = queryRunner.createUniqueConstraint.mock.calls[0][1] as TableUnique;
        expect(uniqueConstraint.name).toBe('uq_asignaciones_empresa_cuenta_chacra');
        expect(uniqueConstraint.columnNames).toEqual(['empresa_id', 'cuenta_empresa_id', 'chacra_id']);

        // 3. FK interna a cuentas_empresa(id) ON DELETE RESTRICT (sin FK a TER)
        expect(queryRunner.createForeignKey).toHaveBeenCalledTimes(1);
        const fk = queryRunner.createForeignKey.mock.calls[0][1] as TableForeignKey;
        expect(fk.name).toBe('fk_asignaciones_cuenta_empresa');
        expect(fk.referencedTableName).toBe('cuentas_empresa');
        expect(fk.columnNames).toEqual(['cuenta_empresa_id']);
        expect(fk.onDelete).toBe('RESTRICT');

        // 4. Checks de estado y versión positiva
        expect(queryRunner.query).toHaveBeenCalledTimes(2);
        const sqlCheckEstado = String(queryRunner.query.mock.calls[0][0]);
        expect(sqlCheckEstado).toContain(`"estado" IN ('ACTIVA', 'INACTIVA')`);
        const sqlCheckVersion = String(queryRunner.query.mock.calls[1][0]);
        expect(sqlCheckVersion).toContain(`"version" >= 1`);

        // 5. Índices de alcance y listado determinista
        expect(queryRunner.createIndex).toHaveBeenCalledTimes(2);
        const indices = queryRunner.createIndex.mock.calls.map((c) => (c[1] as TableIndex).name);
        expect(indices).toContain('ix_asignaciones_capataz_alcance');
        expect(indices).toContain('ix_asignaciones_admin_listado');
    });

    it('ejecuta DOWN eliminando la tabla asignaciones_territoriales_capataz', async () => {
        await migracion.down(queryRunner);

        expect(queryRunner.dropTable).toHaveBeenCalledTimes(1);
        expect(queryRunner.dropTable).toHaveBeenCalledWith('asignaciones_territoriales_capataz', true, true, true);
    });

    it('MapeadorAsignacionTerritorialTypeOrm: round-trip completo entre dominio y TypeORM', () => {
        const dominioOriginal = AsignacionTerritorialCapataz.crear({
            id: '01933b45-1234-7000-8000-000000000001',
            empresaId: '01933b45-1234-7000-8000-000000000002',
            cuentaEmpresaId: '01933b45-1234-7000-8000-000000000003',
            chacraId: '01933b45-1234-7000-8000-000000000004',
        });

        const persistence = MapeadorAsignacionTerritorialTypeOrm.aPersistencia(dominioOriginal);
        expect(persistence.id).toBe(dominioOriginal.id);
        expect(persistence.empresaId).toBe(dominioOriginal.empresaId);
        expect(persistence.cuentaEmpresaId).toBe(dominioOriginal.cuentaEmpresaId);
        expect(persistence.chacraId).toBe(dominioOriginal.chacraId);
        expect(persistence.estado).toBe(EstadoAsignacionTerritorial.ACTIVA);
        expect(persistence.version).toBe(1);

        const dominioReconstituido = MapeadorAsignacionTerritorialTypeOrm.aDominio(persistence);
        expect(dominioReconstituido.id).toBe(dominioOriginal.id);
        expect(dominioReconstituido.empresaId).toBe(dominioOriginal.empresaId);
        expect(dominioReconstituido.cuentaEmpresaId).toBe(dominioOriginal.cuentaEmpresaId);
        expect(dominioReconstituido.chacraId).toBe(dominioOriginal.chacraId);
        expect(dominioReconstituido.estado).toBe(dominioOriginal.estado);
        expect(dominioReconstituido.version).toBe(dominioOriginal.version);
        expect(dominioReconstituido.creadoEn).toEqual(dominioOriginal.creadoEn);
        expect(dominioReconstituido.actualizadoEn).toEqual(dominioOriginal.actualizadoEn);
    });
});
