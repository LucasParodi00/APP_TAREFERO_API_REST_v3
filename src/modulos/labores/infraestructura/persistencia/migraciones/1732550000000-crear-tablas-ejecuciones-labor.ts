import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CrearTablasEjecucionesLabor1732550000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Tabla lab_ejecuciones_labor
        await queryRunner.createTable(
            new Table({
                name: 'lab_ejecuciones_labor',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'campania_id', type: 'uuid', isNullable: false },
                    { name: 'tipo_labor_id', type: 'uuid', isNullable: false },
                    { name: 'orden_labor_id', type: 'uuid', isNullable: true },
                    { name: 'estado', type: 'varchar', length: '30', isNullable: false },
                    { name: 'version_actual_numero', type: 'integer', default: 1, isNullable: false },
                    { name: 'creada_por_cuenta_id', type: 'uuid', isNullable: false },
                    { name: 'motivo_cancelacion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'version', type: 'integer', default: 1, isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndices('lab_ejecuciones_labor', [
            new TableIndex({
                name: 'ix_lab_ejecuciones_labor_empresa_campania',
                columnNames: ['empresa_id', 'campania_id'],
            }),
            new TableIndex({
                name: 'ix_lab_ejecuciones_labor_empresa_estado',
                columnNames: ['empresa_id', 'estado'],
            }),
            new TableIndex({
                name: 'ix_lab_ejecuciones_labor_empresa_orden',
                columnNames: ['empresa_id', 'orden_labor_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'lab_ejecuciones_labor',
            new TableForeignKey({
                name: 'fk_lab_ejecuciones_labor_tipo_labor',
                columnNames: ['tipo_labor_id'],
                referencedTableName: 'lab_tipos_labor',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
            }),
        );

        // 2. Tabla lab_versiones_ejecucion
        await queryRunner.createTable(
            new Table({
                name: 'lab_versiones_ejecucion',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'ejecucion_labor_id', type: 'uuid', isNullable: false },
                    { name: 'numero', type: 'integer', isNullable: false },
                    { name: 'version_anterior_id', type: 'uuid', isNullable: true },
                    { name: 'estado_version', type: 'varchar', length: '30', isNullable: false },
                    { name: 'chacra_id', type: 'uuid', isNullable: true },
                    { name: 'lote_id', type: 'uuid', isNullable: true },
                    { name: 'implantacion_id', type: 'uuid', isNullable: true },
                    { name: 'ciclo_id', type: 'uuid', isNullable: true },
                    { name: 'ubicacion_operativa', type: 'varchar', length: '500', isNullable: true },
                    { name: 'inicio_real', type: 'timestamptz', isNullable: false },
                    { name: 'fin_real', type: 'timestamptz', isNullable: true },
                    { name: 'superficie_real', type: 'numeric', precision: 18, scale: 4, isNullable: true },
                    { name: 'unidad_superficie_id', type: 'uuid', isNullable: true },
                    { name: 'cantidad_real', type: 'numeric', precision: 18, scale: 4, isNullable: true },
                    { name: 'unidad_cantidad_id', type: 'uuid', isNullable: true },
                    { name: 'notas', type: 'varchar', length: '4000', isNullable: true },
                    { name: 'cosecha_id', type: 'uuid', isNullable: true },
                    { name: 'motivo_cambio', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'confirmada_en', type: 'timestamptz', isNullable: true },
                    { name: 'confirmada_por_cuenta_id', type: 'uuid', isNullable: true },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndices('lab_versiones_ejecucion', [
            new TableIndex({
                name: 'ix_lab_versiones_ejecucion_ejecucion',
                columnNames: ['ejecucion_labor_id'],
            }),
            new TableIndex({
                name: 'ix_lab_versiones_ejecucion_empresa',
                columnNames: ['empresa_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'lab_versiones_ejecucion',
            new TableForeignKey({
                name: 'fk_lab_versiones_ejecucion_ejecucion',
                columnNames: ['ejecucion_labor_id'],
                referencedTableName: 'lab_ejecuciones_labor',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // 3. Tabla lab_participaciones_labor
        await queryRunner.createTable(
            new Table({
                name: 'lab_participaciones_labor',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'version_ejecucion_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'cuadrilla_id', type: 'uuid', isNullable: true },
                    { name: 'porcentaje_operativo', type: 'numeric', precision: 5, scale: 2, isNullable: true },
                    { name: 'cantidad_individual', type: 'numeric', precision: 18, scale: 4, isNullable: true },
                    { name: 'unidad_medida_id', type: 'uuid', isNullable: true },
                ],
            }),
            true,
        );

        await queryRunner.createIndices('lab_participaciones_labor', [
            new TableIndex({
                name: 'ix_lab_participaciones_labor_version',
                columnNames: ['version_ejecucion_id'],
            }),
            new TableIndex({
                name: 'ix_lab_participaciones_labor_empleado',
                columnNames: ['empresa_id', 'empleado_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'lab_participaciones_labor',
            new TableForeignKey({
                name: 'fk_lab_participaciones_labor_version',
                columnNames: ['version_ejecucion_id'],
                referencedTableName: 'lab_versiones_ejecucion',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // 4. Tabla lab_intervalos_participacion
        await queryRunner.createTable(
            new Table({
                name: 'lab_intervalos_participacion',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'participacion_id', type: 'uuid', isNullable: false },
                    { name: 'inicio', type: 'timestamptz', isNullable: false },
                    { name: 'fin', type: 'timestamptz', isNullable: true },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'lab_intervalos_participacion',
            new TableIndex({
                name: 'ix_lab_intervalos_participacion_participacion',
                columnNames: ['participacion_id'],
            }),
        );

        await queryRunner.createForeignKey(
            'lab_intervalos_participacion',
            new TableForeignKey({
                name: 'fk_lab_intervalos_participacion_participacion',
                columnNames: ['participacion_id'],
                referencedTableName: 'lab_participaciones_labor',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // 5. Tabla lab_consumos_labor
        await queryRunner.createTable(
            new Table({
                name: 'lab_consumos_labor',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'version_ejecucion_id', type: 'uuid', isNullable: false },
                    { name: 'articulo_id', type: 'uuid', isNullable: false },
                    { name: 'almacen_id', type: 'uuid', isNullable: false },
                    { name: 'partida_id', type: 'uuid', isNullable: true },
                    { name: 'cantidad', type: 'numeric', precision: 18, scale: 4, isNullable: false },
                    { name: 'unidad_id', type: 'uuid', isNullable: false },
                    { name: 'estado', type: 'varchar', length: '30', isNullable: false },
                    { name: 'motivo_rechazo', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndices('lab_consumos_labor', [
            new TableIndex({
                name: 'ix_lab_consumos_labor_version',
                columnNames: ['version_ejecucion_id'],
            }),
            new TableIndex({
                name: 'ix_lab_consumos_labor_empresa_articulo',
                columnNames: ['empresa_id', 'articulo_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'lab_consumos_labor',
            new TableForeignKey({
                name: 'fk_lab_consumos_labor_version',
                columnNames: ['version_ejecucion_id'],
                referencedTableName: 'lab_versiones_ejecucion',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // 6. Tabla lab_eventos_ejecucion
        await queryRunner.createTable(
            new Table({
                name: 'lab_eventos_ejecucion',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'ejecucion_labor_id', type: 'uuid', isNullable: false },
                    { name: 'tipo_evento', type: 'varchar', length: '30', isNullable: false },
                    { name: 'cuenta_id', type: 'uuid', isNullable: false },
                    { name: 'ocurrido_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                    { name: 'motivo', type: 'varchar', length: '1000', isNullable: true },
                ],
            }),
            true,
        );

        await queryRunner.createIndices('lab_eventos_ejecucion', [
            new TableIndex({
                name: 'ix_lab_eventos_ejecucion_ejecucion',
                columnNames: ['ejecucion_labor_id'],
            }),
            new TableIndex({
                name: 'ix_lab_eventos_ejecucion_empresa',
                columnNames: ['empresa_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'lab_eventos_ejecucion',
            new TableForeignKey({
                name: 'fk_lab_eventos_ejecucion_ejecucion',
                columnNames: ['ejecucion_labor_id'],
                referencedTableName: 'lab_ejecuciones_labor',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('lab_eventos_ejecucion', true);
        await queryRunner.dropTable('lab_consumos_labor', true);
        await queryRunner.dropTable('lab_intervalos_participacion', true);
        await queryRunner.dropTable('lab_participaciones_labor', true);
        await queryRunner.dropTable('lab_versiones_ejecucion', true);
        await queryRunner.dropTable('lab_ejecuciones_labor', true);
    }
}
