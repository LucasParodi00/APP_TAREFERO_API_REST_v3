import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CrearTablasAsistenciaYRemuneraciones1732150000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. asistencias
        await queryRunner.createTable(
            new Table({
                name: 'asistencias',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'fecha', type: 'date', isNullable: false },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'resultado', type: 'varchar', length: '30', isNullable: false },
                    { name: 'horas_totales', type: 'decimal', precision: 5, scale: 2, default: 0 },
                    { name: 'minutos_totales', type: 'int', default: 0 },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'asistencias',
            new TableIndex({
                name: 'idx_asistencias_empresa_empleado_fecha',
                columnNames: ['empresa_id', 'empleado_id', 'fecha'],
                isUnique: true,
            }),
        );

        // 2. asistencia_intervalos
        await queryRunner.createTable(
            new Table({
                name: 'asistencia_intervalos',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'asistencia_id', type: 'uuid', isNullable: false },
                    { name: 'ingreso', type: 'varchar', length: '5', isNullable: false },
                    { name: 'egreso', type: 'varchar', length: '5', isNullable: false },
                    { name: 'duracion_minutos', type: 'int', isNullable: false },
                    { name: 'duracion_horas', type: 'decimal', precision: 5, scale: 2, isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'asistencia_intervalos',
            new TableIndex({
                name: 'idx_asistencia_intervalos_asistencia',
                columnNames: ['asistencia_id'],
            }),
        );

        // 3. asistencia_versiones
        await queryRunner.createTable(
            new Table({
                name: 'asistencia_versiones',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'asistencia_id', type: 'uuid', isNullable: false },
                    { name: 'numero_version', type: 'int', isNullable: false },
                    { name: 'resultado', type: 'varchar', length: '30', isNullable: false },
                    { name: 'motivo_correccion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'modificado_por_cuenta_id', type: 'varchar', length: '100', isNullable: false },
                    { name: 'fecha_hora_utc', type: 'timestamptz', isNullable: false },
                    { name: 'intervalos_snapshot', type: 'jsonb', default: "'[]'", isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'asistencia_versiones',
            new TableIndex({
                name: 'idx_asistencia_versiones_asistencia',
                columnNames: ['asistencia_id', 'numero_version'],
                isUnique: true,
            }),
        );

        // 4. configuraciones_remuneracion
        await queryRunner.createTable(
            new Table({
                name: 'configuraciones_remuneracion',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'modalidad', type: 'varchar', length: '30', isNullable: false },
                    { name: 'monto_base', type: 'decimal', precision: 12, scale: 2, isNullable: true },
                    { name: 'moneda', type: 'varchar', length: '3', isNullable: true },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'configuraciones_remuneracion',
            new TableIndex({
                name: 'idx_config_remuneracion_empresa_empleado',
                columnNames: ['empresa_id', 'empleado_id'],
                isUnique: true,
            }),
        );

        // 5. tarifas_remuneracion
        await queryRunner.createTable(
            new Table({
                name: 'tarifas_remuneracion',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'concepto', type: 'varchar', length: '200', isNullable: false },
                    { name: 'tipo_componente', type: 'varchar', length: '30', isNullable: false },
                    { name: 'valor_unitario', type: 'decimal', precision: 12, scale: 2, isNullable: false },
                    { name: 'moneda', type: 'varchar', length: '3', isNullable: false },
                    { name: 'unidad_medida', type: 'varchar', length: '30', isNullable: false },
                    { name: 'vigente_desde', type: 'date', isNullable: false },
                    { name: 'vigente_hasta', type: 'date', isNullable: true },
                    { name: 'activo', type: 'boolean', default: true, isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'tarifas_remuneracion',
            new TableIndex({
                name: 'idx_tarifas_remuneracion_empresa_activo',
                columnNames: ['empresa_id', 'activo'],
            }),
        );

        // 6. devengos_brutos
        await queryRunner.createTable(
            new Table({
                name: 'devengos_brutos',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'empleado_id', type: 'uuid', isNullable: false },
                    { name: 'periodo', type: 'varchar', length: '7', isNullable: false },
                    { name: 'fecha_calculo', type: 'date', isNullable: false },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'total_bruto', type: 'decimal', precision: 14, scale: 2, isNullable: false },
                    { name: 'moneda', type: 'varchar', length: '3', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'devengos_brutos',
            new TableIndex({
                name: 'idx_devengos_brutos_empresa_empleado_periodo',
                columnNames: ['empresa_id', 'empleado_id', 'periodo'],
            }),
        );

        // 7. devengo_componentes
        await queryRunner.createTable(
            new Table({
                name: 'devengo_componentes',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'devengo_id', type: 'uuid', isNullable: false },
                    { name: 'tipo', type: 'varchar', length: '30', isNullable: false },
                    { name: 'descripcion', type: 'varchar', length: '250', isNullable: false },
                    { name: 'cantidad', type: 'decimal', precision: 12, scale: 2, isNullable: false },
                    { name: 'valor_unitario', type: 'decimal', precision: 12, scale: 2, isNullable: false },
                    { name: 'subtotal', type: 'decimal', precision: 12, scale: 2, isNullable: false },
                    { name: 'moneda', type: 'varchar', length: '3', isNullable: false },
                    { name: 'origen_modulo', type: 'varchar', length: '10', isNullable: false },
                    { name: 'origen_tipo_hecho', type: 'varchar', length: '50', isNullable: false },
                    { name: 'origen_id_hecho', type: 'varchar', length: '100', isNullable: false },
                    { name: 'origen_version_hecho', type: 'int', isNullable: false },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'devengo_componentes',
            new TableIndex({
                name: 'idx_devengo_componentes_devengo',
                columnNames: ['devengo_id'],
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('devengo_componentes', true);
        await queryRunner.dropTable('devengos_brutos', true);
        await queryRunner.dropTable('tarifas_remuneracion', true);
        await queryRunner.dropTable('configuraciones_remuneracion', true);
        await queryRunner.dropTable('asistencia_versiones', true);
        await queryRunner.dropTable('asistencia_intervalos', true);
        await queryRunner.dropTable('asistencias', true);
    }
}
