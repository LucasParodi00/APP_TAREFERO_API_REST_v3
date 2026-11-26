import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey, TableColumn } from 'typeorm';

export class AgregarFenologiaSanidadYSeguimientos1732500000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Columnas en tabla observaciones
        await queryRunner.addColumn(
            'observaciones',
            new TableColumn({
                name: 'detalle_sanitario',
                type: 'jsonb',
                isNullable: true,
            }),
        );

        await queryRunner.addColumn(
            'observaciones',
            new TableColumn({
                name: 'motivo_resolucion',
                type: 'text',
                isNullable: true,
            }),
        );

        // 2. Tabla observaciones_periodos_fenologicos (OBS-ENT-001)
        await queryRunner.createTable(
            new Table({
                name: 'observaciones_periodos_fenologicos',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                    },
                    {
                        name: 'empresa_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'implantacion_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'estado_fenologico_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'fecha_inicio',
                        type: 'date',
                        isNullable: false,
                    },
                    {
                        name: 'fecha_fin',
                        type: 'date',
                        isNullable: true,
                    },
                    {
                        name: 'nota',
                        type: 'text',
                        isNullable: true,
                    },
                    {
                        name: 'evaluacion',
                        type: 'varchar',
                        length: '20',
                        isNullable: true,
                    },
                    {
                        name: 'version',
                        type: 'integer',
                        default: 1,
                        isNullable: false,
                    },
                    {
                        name: 'historial_correcciones',
                        type: 'jsonb',
                        default: "'[]'",
                        isNullable: false,
                    },
                    {
                        name: 'creado_en',
                        type: 'timestamptz',
                        default: 'now()',
                        isNullable: false,
                    },
                    {
                        name: 'actualizado_en',
                        type: 'timestamptz',
                        default: 'now()',
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'observaciones_periodos_fenologicos',
            new TableIndex({
                name: 'ix_obs_periodos_empresa_implantacion',
                columnNames: ['empresa_id', 'implantacion_id'],
            }),
        );

        await queryRunner.createIndex(
            'observaciones_periodos_fenologicos',
            new TableIndex({
                name: 'ix_obs_periodos_estado',
                columnNames: ['estado_fenologico_id'],
            }),
        );

        // OBS-BR-001: Un solo período vigente por implantación
        await queryRunner.query(`
            CREATE UNIQUE INDEX "uq_obs_periodo_vigente_por_implantacion"
            ON "observaciones_periodos_fenologicos" ("empresa_id", "implantacion_id")
            WHERE "fecha_fin" IS NULL;
        `);

        // 3. Tabla observaciones_problemas_sanitarios (OBS-ENT-005)
        await queryRunner.createTable(
            new Table({
                name: 'observaciones_problemas_sanitarios',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                    },
                    {
                        name: 'empresa_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'nombre',
                        type: 'varchar',
                        length: '100',
                        isNullable: false,
                    },
                    {
                        name: 'descripcion',
                        type: 'text',
                        isNullable: true,
                    },
                    {
                        name: 'cultivo_ids',
                        type: 'jsonb',
                        isNullable: false,
                    },
                    {
                        name: 'estado',
                        type: 'varchar',
                        length: '20',
                        isNullable: false,
                    },
                    {
                        name: 'creado_en',
                        type: 'timestamptz',
                        default: 'now()',
                        isNullable: false,
                    },
                    {
                        name: 'actualizado_en',
                        type: 'timestamptz',
                        default: 'now()',
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'observaciones_problemas_sanitarios',
            new TableIndex({
                name: 'ix_obs_problemas_empresa_estado',
                columnNames: ['empresa_id', 'estado'],
            }),
        );

        await queryRunner.createIndex(
            'observaciones_problemas_sanitarios',
            new TableIndex({
                name: 'uq_obs_problemas_empresa_nombre',
                columnNames: ['empresa_id', 'nombre'],
                isUnique: true,
            }),
        );

        // 4. Tabla observaciones_seguimientos (OBS-ENT-006)
        await queryRunner.createTable(
            new Table({
                name: 'observaciones_seguimientos',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                    },
                    {
                        name: 'empresa_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'observacion_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'fecha_hora',
                        type: 'timestamptz',
                        isNullable: false,
                    },
                    {
                        name: 'evaluacion',
                        type: 'text',
                        isNullable: false,
                    },
                    {
                        name: 'evolucion',
                        type: 'varchar',
                        length: '20',
                        isNullable: false,
                    },
                    {
                        name: 'registrado_por_cuenta_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'archivo_ids',
                        type: 'jsonb',
                        default: "'[]'",
                        isNullable: false,
                    },
                    {
                        name: 'creado_en',
                        type: 'timestamptz',
                        default: 'now()',
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'observaciones_seguimientos',
            new TableIndex({
                name: 'ix_obs_seguimientos_observacion',
                columnNames: ['observacion_id'],
            }),
        );

        await queryRunner.createIndex(
            'observaciones_seguimientos',
            new TableIndex({
                name: 'ix_obs_seguimientos_empresa',
                columnNames: ['empresa_id'],
            }),
        );

        await queryRunner.createForeignKey(
            'observaciones_seguimientos',
            new TableForeignKey({
                name: 'fk_obs_seguimientos_observacion',
                columnNames: ['observacion_id'],
                referencedTableName: 'observaciones',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('observaciones_seguimientos', true);
        await queryRunner.query('DROP INDEX IF EXISTS "uq_obs_periodo_vigente_por_implantacion"');
        await queryRunner.dropTable('observaciones_periodos_fenologicos', true);
        await queryRunner.dropTable('observaciones_problemas_sanitarios', true);
        await queryRunner.dropColumn('observaciones', 'motivo_resolucion');
        await queryRunner.dropColumn('observaciones', 'detalle_sanitario');
    }
}
