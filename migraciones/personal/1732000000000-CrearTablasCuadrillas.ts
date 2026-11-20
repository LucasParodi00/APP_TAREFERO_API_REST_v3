import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CrearTablasCuadrillas1732000000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. cuadrillas
        await queryRunner.createTable(
            new Table({
                name: 'cuadrillas',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'codigo', type: 'varchar', length: '10', isNullable: false },
                    { name: 'nombre', type: 'varchar', length: '150', isNullable: false },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'creador_empleado_id', type: 'uuid', isNullable: false },
                    { name: 'version', type: 'int', default: 1, isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'cuadrillas',
            new TableIndex({
                name: 'idx_cuadrillas_empresa_codigo',
                columnNames: ['empresa_id', 'codigo'],
                isUnique: true,
            }),
        );

        await queryRunner.createIndex(
            'cuadrillas',
            new TableIndex({
                name: 'idx_cuadrillas_empresa_estado',
                columnNames: ['empresa_id', 'estado'],
            }),
        );

        // 2. periodos_responsabilidad_cuadrillas
        await queryRunner.createTable(
            new Table({
                name: 'periodos_responsabilidad_cuadrillas',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'cuadrilla_id', type: 'uuid', isNullable: false },
                    { name: 'capataz_empleado_id', type: 'uuid', isNullable: false },
                    { name: 'inicio', type: 'timestamptz', isNullable: false },
                    { name: 'fin', type: 'timestamptz', isNullable: true },
                    { name: 'asignada_por_cuenta_id', type: 'uuid', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'periodos_responsabilidad_cuadrillas',
            new TableForeignKey({
                columnNames: ['cuadrilla_id'],
                referencedTableName: 'cuadrillas',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createIndex(
            'periodos_responsabilidad_cuadrillas',
            new TableIndex({
                name: 'idx_resp_cuadrillas_empresa_cuadrilla',
                columnNames: ['empresa_id', 'cuadrilla_id'],
            }),
        );

        await queryRunner.createIndex(
            'periodos_responsabilidad_cuadrillas',
            new TableIndex({
                name: 'idx_resp_cuadrillas_capataz_vigente',
                columnNames: ['empresa_id', 'capataz_empleado_id', 'fin'],
            }),
        );

        // 3. membresias_cuadrillas
        await queryRunner.createTable(
            new Table({
                name: 'membresias_cuadrillas',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'cuadrilla_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'inicio', type: 'date', isNullable: false },
                    { name: 'fin', type: 'date', isNullable: true },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'membresias_cuadrillas',
            new TableForeignKey({
                columnNames: ['cuadrilla_id'],
                referencedTableName: 'cuadrillas',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createIndex(
            'membresias_cuadrillas',
            new TableIndex({
                name: 'idx_membresias_cuadrillas_empresa_cuadrilla',
                columnNames: ['empresa_id', 'cuadrilla_id'],
            }),
        );

        await queryRunner.createIndex(
            'membresias_cuadrillas',
            new TableIndex({
                name: 'idx_membresias_cuadrillas_empleado_vigente',
                columnNames: ['empresa_id', 'empleado_id', 'fin'],
            }),
        );

        // 4. periodos_liderazgo_cuadrillas
        await queryRunner.createTable(
            new Table({
                name: 'periodos_liderazgo_cuadrillas',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'cuadrilla_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'inicio', type: 'date', isNullable: false },
                    { name: 'fin', type: 'date', isNullable: true },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'periodos_liderazgo_cuadrillas',
            new TableForeignKey({
                columnNames: ['cuadrilla_id'],
                referencedTableName: 'cuadrillas',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createIndex(
            'periodos_liderazgo_cuadrillas',
            new TableIndex({
                name: 'idx_liderazgo_cuadrillas_empresa_cuadrilla',
                columnNames: ['empresa_id', 'cuadrilla_id'],
            }),
        );

        await queryRunner.createIndex(
            'periodos_liderazgo_cuadrillas',
            new TableIndex({
                name: 'idx_liderazgo_cuadrillas_vigente',
                columnNames: ['empresa_id', 'cuadrilla_id', 'fin'],
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('periodos_liderazgo_cuadrillas', true, true, true);
        await queryRunner.dropTable('membresias_cuadrillas', true, true, true);
        await queryRunner.dropTable('periodos_responsabilidad_cuadrillas', true, true, true);
        await queryRunner.dropTable('cuadrillas', true, true, true);
    }
}
