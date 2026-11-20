import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CrearTablasPersonal1731460000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. empleados
        await queryRunner.createTable(
            new Table({
                name: 'empleados',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'tipo_documento', type: 'varchar', length: '20', isNullable: false },
                    { name: 'detalle_tipo_documento', type: 'varchar', length: '150', isNullable: true },
                    { name: 'numero_documento', type: 'varchar', length: '50', isNullable: false },
                    { name: 'nombre', type: 'varchar', length: '150', isNullable: false },
                    { name: 'apellido', type: 'varchar', length: '150', isNullable: false },
                    { name: 'telefono_contacto', type: 'varchar', length: '30', isNullable: false },
                    { name: 'fecha_nacimiento', type: 'date', isNullable: true },
                    { name: 'domicilio', type: 'varchar', length: '100', isNullable: true },
                    { name: 'grupo_sanguineo', type: 'varchar', length: '5', isNullable: true },
                    { name: 'factor_sanguineo', type: 'varchar', length: '10', isNullable: true },
                    { name: 'especialidad', type: 'varchar', length: '100', isNullable: true },
                    { name: 'notas', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'version', type: 'int', default: 1, isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'empleados',
            new TableIndex({
                name: 'idx_empleados_empresa_documento',
                columnNames: ['empresa_id', 'tipo_documento', 'numero_documento'],
                isUnique: true,
            }),
        );

        await queryRunner.createIndex(
            'empleados',
            new TableIndex({
                name: 'idx_empleados_empresa_estado_apellido',
                columnNames: ['empresa_id', 'estado', 'apellido', 'nombre'],
            }),
        );

        // 2. periodos_laborales
        await queryRunner.createTable(
            new Table({
                name: 'periodos_laborales',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'inicio', type: 'date', isNullable: false },
                    { name: 'fin', type: 'date', isNullable: true },
                    { name: 'motivo_fin', type: 'varchar', length: '1000', isNullable: true },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'periodos_laborales',
            new TableForeignKey({
                columnNames: ['empleado_id'],
                referencedTableName: 'empleados',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createIndex(
            'periodos_laborales',
            new TableIndex({
                name: 'idx_periodos_empleado',
                columnNames: ['empleado_id', 'inicio'],
            }),
        );

        // 3. contactos_emergencia
        await queryRunner.createTable(
            new Table({
                name: 'contactos_emergencia',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'nombre', type: 'varchar', length: '150', isNullable: false },
                    { name: 'vinculo', type: 'varchar', length: '150', isNullable: false },
                    { name: 'telefono', type: 'varchar', length: '30', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'contactos_emergencia',
            new TableForeignKey({
                columnNames: ['empleado_id'],
                referencedTableName: 'empleados',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createIndex(
            'contactos_emergencia',
            new TableIndex({
                name: 'idx_contactos_empleado',
                columnNames: ['empleado_id'],
            }),
        );

        // 4. licencias_empleado
        await queryRunner.createTable(
            new Table({
                name: 'licencias_empleado',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'tipo', type: 'varchar', length: '150', isNullable: false },
                    { name: 'numero', type: 'varchar', length: '150', isNullable: true },
                    { name: 'emitida_en', type: 'date', isNullable: true },
                    { name: 'vence_en', type: 'date', isNullable: true },
                    { name: 'archivo_id', type: 'uuid', isNullable: true },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'licencias_empleado',
            new TableForeignKey({
                columnNames: ['empleado_id'],
                referencedTableName: 'empleados',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createIndex(
            'licencias_empleado',
            new TableIndex({
                name: 'idx_licencias_empleado',
                columnNames: ['empleado_id'],
            }),
        );

        // 5. restricciones_operativas
        await queryRunner.createTable(
            new Table({
                name: 'restricciones_operativas',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'tipo', type: 'varchar', length: '150', isNullable: false },
                    { name: 'inicio', type: 'date', isNullable: false },
                    { name: 'fin', type: 'date', isNullable: true },
                    { name: 'mensaje_operativo', type: 'varchar', length: '1000', isNullable: false },
                    { name: 'anulada_en', type: 'timestamptz', isNullable: true },
                    { name: 'anulada_por_cuenta_id', type: 'uuid', isNullable: true },
                    { name: 'motivo_anulacion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'version', type: 'int', default: 1, isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'restricciones_operativas',
            new TableForeignKey({
                columnNames: ['empleado_id'],
                referencedTableName: 'empleados',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createIndex(
            'restricciones_operativas',
            new TableIndex({
                name: 'idx_restricciones_empleado_inicio',
                columnNames: ['empresa_id', 'empleado_id', 'inicio'],
            }),
        );

        // 6. indisponibilidades
        await queryRunner.createTable(
            new Table({
                name: 'indisponibilidades',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'tipo', type: 'varchar', length: '50', isNullable: false },
                    { name: 'inicio', type: 'date', isNullable: false },
                    { name: 'fin', type: 'date', isNullable: false },
                    { name: 'mensaje_operativo', type: 'varchar', length: '1000', isNullable: false },
                    { name: 'archivo_id', type: 'uuid', isNullable: true },
                    { name: 'anulada_en', type: 'timestamptz', isNullable: true },
                    { name: 'anulada_por_cuenta_id', type: 'uuid', isNullable: true },
                    { name: 'motivo_anulacion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'version', type: 'int', default: 1, isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'indisponibilidades',
            new TableForeignKey({
                columnNames: ['empleado_id'],
                referencedTableName: 'empleados',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createIndex(
            'indisponibilidades',
            new TableIndex({
                name: 'idx_indisponibilidades_empleado_fechas',
                columnNames: ['empresa_id', 'empleado_id', 'inicio', 'fin'],
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('indisponibilidades', true);
        await queryRunner.dropTable('restricciones_operativas', true);
        await queryRunner.dropTable('licencias_empleado', true);
        await queryRunner.dropTable('contactos_emergencia', true);
        await queryRunner.dropTable('periodos_laborales', true);
        await queryRunner.dropTable('empleados', true);
    }
}
