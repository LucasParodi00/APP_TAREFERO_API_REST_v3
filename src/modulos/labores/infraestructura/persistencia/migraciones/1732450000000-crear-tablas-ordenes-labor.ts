import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CrearTablasOrdenesLabor1732450000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Tabla lab_ordenes_labor
        await queryRunner.createTable(
            new Table({
                name: 'lab_ordenes_labor',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'campania_id', type: 'uuid', isNullable: false },
                    { name: 'tipo_labor_id', type: 'uuid', isNullable: false },
                    { name: 'chacra_id', type: 'uuid', isNullable: true },
                    { name: 'lote_id', type: 'uuid', isNullable: true },
                    { name: 'implantacion_id', type: 'uuid', isNullable: true },
                    { name: 'ciclo_id', type: 'uuid', isNullable: true },
                    { name: 'ubicacion_operativa', type: 'varchar', length: '500', isNullable: true },
                    { name: 'inicio_previsto', type: 'timestamptz', isNullable: false },
                    { name: 'fin_previsto', type: 'timestamptz', isNullable: true },
                    { name: 'superficie_estimada_hectareas', type: 'numeric', precision: 18, scale: 4, isNullable: true },
                    { name: 'cantidad_estimada', type: 'numeric', precision: 18, scale: 4, isNullable: true },
                    { name: 'unidad_medida_id', type: 'uuid', isNullable: true },
                    { name: 'notas', type: 'varchar', length: '4000', isNullable: true },
                    { name: 'observacion_origen_id', type: 'uuid', isNullable: true },
                    { name: 'prioridad', type: 'varchar', length: '20', isNullable: true },
                    { name: 'motivo_ajuste_prioridad', type: 'varchar', length: '500', isNullable: true },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'motivo_cancelacion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'creada_por_cuenta_id', type: 'uuid', isNullable: false },
                    { name: 'version', type: 'integer', default: 1, isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndices('lab_ordenes_labor', [
            new TableIndex({
                name: 'ix_lab_ordenes_labor_empresa_campania',
                columnNames: ['empresa_id', 'campania_id'],
            }),
            new TableIndex({
                name: 'ix_lab_ordenes_labor_empresa_estado',
                columnNames: ['empresa_id', 'estado'],
            }),
            new TableIndex({
                name: 'ix_lab_ordenes_labor_empresa_lote',
                columnNames: ['empresa_id', 'lote_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'lab_ordenes_labor',
            new TableForeignKey({
                name: 'fk_lab_ordenes_labor_tipo_labor',
                columnNames: ['tipo_labor_id'],
                referencedTableName: 'lab_tipos_labor',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
            }),
        );

        // 2. Tabla lab_asignaciones_orden
        await queryRunner.createTable(
            new Table({
                name: 'lab_asignaciones_orden',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'orden_labor_id', type: 'uuid', isNullable: false },
                    { name: 'tipo_asignacion', type: 'varchar', length: '20', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: true },
                    { name: 'cuadrilla_id', type: 'uuid', isNullable: true },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndices('lab_asignaciones_orden', [
            new TableIndex({
                name: 'ix_lab_asignaciones_orden_orden',
                columnNames: ['orden_labor_id'],
            }),
            new TableIndex({
                name: 'ix_lab_asignaciones_orden_empresa',
                columnNames: ['empresa_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'lab_asignaciones_orden',
            new TableForeignKey({
                name: 'fk_lab_asignaciones_orden_orden',
                columnNames: ['orden_labor_id'],
                referencedTableName: 'lab_ordenes_labor',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // 3. Tabla lab_evidencias_labor
        await queryRunner.createTable(
            new Table({
                name: 'lab_evidencias_labor',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'orden_labor_id', type: 'uuid', isNullable: true },
                    { name: 'ejecucion_labor_id', type: 'uuid', isNullable: true },
                    { name: 'archivo_id', type: 'uuid', isNullable: false },
                    { name: 'tipo', type: 'varchar', length: '30', isNullable: false },
                    { name: 'descripcion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'incorporado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndices('lab_evidencias_labor', [
            new TableIndex({
                name: 'ix_lab_evidencias_labor_orden',
                columnNames: ['orden_labor_id'],
            }),
            new TableIndex({
                name: 'ix_lab_evidencias_labor_empresa',
                columnNames: ['empresa_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'lab_evidencias_labor',
            new TableForeignKey({
                name: 'fk_lab_evidencias_labor_orden',
                columnNames: ['orden_labor_id'],
                referencedTableName: 'lab_ordenes_labor',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('lab_evidencias_labor', true);
        await queryRunner.dropTable('lab_asignaciones_orden', true);
        await queryRunner.dropTable('lab_ordenes_labor', true);
    }
}
