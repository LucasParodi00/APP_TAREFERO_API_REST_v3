import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CrearTablasObservaciones1732060800000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Tabla observaciones_tipos (OBS-ENT-002)
        await queryRunner.createTable(
            new Table({
                name: 'observaciones_tipos',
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
                        type: 'varchar',
                        length: '500',
                        isNullable: true,
                    },
                    {
                        name: 'clasificacion',
                        type: 'varchar',
                        length: '30',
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
            'observaciones_tipos',
            new TableIndex({
                name: 'uq_observaciones_tipos_empresa_nombre',
                columnNames: ['empresa_id', 'nombre'],
                isUnique: true,
            }),
        );

        await queryRunner.createIndex(
            'observaciones_tipos',
            new TableIndex({
                name: 'ix_observaciones_tipos_empresa_estado',
                columnNames: ['empresa_id', 'estado'],
            }),
        );

        // 2. Tabla observaciones (OBS-ENT-003)
        await queryRunner.createTable(
            new Table({
                name: 'observaciones',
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
                        name: 'tipo_observacion_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'nota',
                        type: 'text',
                        isNullable: false,
                    },
                    {
                        name: 'urgencia',
                        type: 'varchar',
                        length: '20',
                        isNullable: false,
                    },
                    {
                        name: 'momento_observado',
                        type: 'timestamptz',
                        isNullable: false,
                    },
                    {
                        name: 'registrado_por_cuenta_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'empleado_observador_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'chacra_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'lote_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'implantacion_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'punto_geografico',
                        type: 'geometry',
                        spatialFeatureType: 'Point',
                        srid: 4326,
                        isNullable: true,
                    },
                    {
                        name: 'ubicacion_descripcion',
                        type: 'varchar',
                        length: '500',
                        isNullable: true,
                    },
                    {
                        name: 'periodo_fenologico_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'estado',
                        type: 'varchar',
                        length: '20',
                        isNullable: false,
                    },
                    {
                        name: 'version',
                        type: 'integer',
                        default: 1,
                        isNullable: false,
                    },
                    {
                        name: 'historial_versiones',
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

        await queryRunner.createForeignKey(
            'observaciones',
            new TableForeignKey({
                name: 'fk_observaciones_tipo',
                columnNames: ['tipo_observacion_id'],
                referencedTableName: 'observaciones_tipos',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
            }),
        );

        await queryRunner.createIndex(
            'observaciones',
            new TableIndex({
                name: 'ix_observaciones_empresa_estado_momento',
                columnNames: ['empresa_id', 'estado', 'momento_observado'],
            }),
        );

        await queryRunner.createIndex(
            'observaciones',
            new TableIndex({
                name: 'ix_observaciones_chacra',
                columnNames: ['chacra_id'],
            }),
        );

        await queryRunner.createIndex(
            'observaciones',
            new TableIndex({
                name: 'ix_observaciones_lote',
                columnNames: ['lote_id'],
            }),
        );

        await queryRunner.createIndex(
            'observaciones',
            new TableIndex({
                name: 'ix_observaciones_implantacion',
                columnNames: ['implantacion_id'],
            }),
        );

        // Índice espacial GiST para búsquedas geográficas
        await queryRunner.query(`
            CREATE INDEX sx_observaciones_punto_geografico
            ON observaciones USING GIST (punto_geografico);
        `);

        // 3. Tabla observaciones_evidencias (OBS-ENT-007)
        await queryRunner.createTable(
            new Table({
                name: 'observaciones_evidencias',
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
                        name: 'archivo_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'descripcion',
                        type: 'varchar',
                        length: '300',
                        isNullable: true,
                    },
                    {
                        name: 'vinculado_por_cuenta_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'vinculado_en',
                        type: 'timestamptz',
                        default: 'now()',
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'observaciones_evidencias',
            new TableForeignKey({
                name: 'fk_observaciones_evidencias_obs',
                columnNames: ['observacion_id'],
                referencedTableName: 'observaciones',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createIndex(
            'observaciones_evidencias',
            new TableIndex({
                name: 'ix_observaciones_evidencias_obs',
                columnNames: ['observacion_id'],
            }),
        );

        await queryRunner.createIndex(
            'observaciones_evidencias',
            new TableIndex({
                name: 'ix_observaciones_evidencias_empresa',
                columnNames: ['empresa_id'],
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('observaciones_evidencias', true);
        await queryRunner.dropTable('observaciones', true);
        await queryRunner.dropTable('observaciones_tipos', true);
    }
}
