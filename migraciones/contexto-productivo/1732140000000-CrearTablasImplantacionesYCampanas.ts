import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class CrearTablasImplantacionesYCampanas1732140000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. IMPLANTACIONES
        await queryRunner.createTable(
            new Table({
                name: 'implantaciones',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'lote_id', type: 'uuid', isNullable: false },
                    { name: 'cultivo_id', type: 'uuid', isNullable: false },
                    { name: 'variedad_id', type: 'uuid', isNullable: true },
                    {
                        name: 'superficie_hectareas',
                        type: 'numeric',
                        precision: 10,
                        scale: 4,
                        isNullable: false,
                    },
                    { name: 'sector', type: 'varchar', length: '100', isNullable: true },
                    { name: 'sector_normalizado', type: 'varchar', length: '100', isNullable: true },
                    { name: 'fecha_implantacion', type: 'varchar', length: '10', isNullable: false },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'fecha_finalizacion', type: 'varchar', length: '10', isNullable: true },
                    { name: 'motivo_finalizacion', type: 'text', isNullable: true },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'version', type: 'int', default: 1 },
                ],
                indices: [
                    new TableIndex({
                        name: 'idx_implantaciones_empresa_lote',
                        columnNames: ['empresa_id', 'lote_id'],
                    }),
                    new TableIndex({
                        name: 'idx_implantaciones_estado',
                        columnNames: ['empresa_id', 'estado'],
                    }),
                ],
            }),
            true,
        );

        // 2. CAMPANAS
        await queryRunner.createTable(
            new Table({
                name: 'campanas',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'nombre', type: 'varchar', length: '150', isNullable: false },
                    { name: 'nombre_normalizado', type: 'varchar', length: '150', isNullable: false },
                    { name: 'fecha_inicio', type: 'varchar', length: '10', isNullable: false },
                    { name: 'fecha_fin_tentativa', type: 'varchar', length: '10', isNullable: false },
                    { name: 'fecha_fin_real', type: 'varchar', length: '10', isNullable: true },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'version', type: 'int', default: 1 },
                ],
                indices: [
                    new TableIndex({
                        name: 'uq_campana_empresa_nombre',
                        columnNames: ['empresa_id', 'nombre_normalizado'],
                        isUnique: true,
                    }),
                ],
            }),
            true,
        );

        // 3. ALCANCES_CAMPANA
        await queryRunner.createTable(
            new Table({
                name: 'alcances_campana',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'campana_id', type: 'uuid', isNullable: false },
                    { name: 'lote_id', type: 'uuid', isNullable: false },
                    { name: 'implantacion_id', type: 'uuid', isNullable: true },
                    { name: 'origen', type: 'varchar', length: '20', isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                ],
                indices: [
                    new TableIndex({
                        name: 'idx_alcance_campana_lote',
                        columnNames: ['campana_id', 'lote_id'],
                    }),
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'alcances_campana',
            new TableForeignKey({
                name: 'fk_alcance_campana_campana',
                columnNames: ['campana_id'],
                referencedTableName: 'campanas',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // 4. CICLOS_PRODUCTIVOS
        await queryRunner.createTable(
            new Table({
                name: 'ciclos_productivos',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'campana_id', type: 'uuid', isNullable: false },
                    { name: 'implantacion_id', type: 'uuid', isNullable: false },
                    { name: 'lote_id', type: 'uuid', isNullable: false },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'fecha_inicio', type: 'varchar', length: '10', isNullable: false },
                    { name: 'fecha_fin', type: 'varchar', length: '10', isNullable: true },
                    { name: 'motivo_finalizacion', type: 'text', isNullable: true },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                ],
                indices: [
                    new TableIndex({
                        name: 'idx_ciclos_implantacion_estado',
                        columnNames: ['implantacion_id', 'estado'],
                    }),
                    new TableIndex({
                        name: 'idx_ciclos_campana',
                        columnNames: ['campana_id'],
                    }),
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'ciclos_productivos',
            new TableForeignKey({
                name: 'fk_ciclos_productivos_campana',
                columnNames: ['campana_id'],
                referencedTableName: 'campanas',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('ciclos_productivos', true, true, true);
        await queryRunner.dropTable('alcances_campana', true, true, true);
        await queryRunner.dropTable('campanas', true, true, true);
        await queryRunner.dropTable('implantaciones', true, true, true);
    }
}
