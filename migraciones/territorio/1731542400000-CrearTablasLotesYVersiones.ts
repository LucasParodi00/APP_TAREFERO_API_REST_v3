import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CrearTablasLotesYVersiones1731542400000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Tabla lotes
        await queryRunner.createTable(
            new Table({
                name: 'lotes',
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
                        name: 'chacra_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'codigo',
                        type: 'varchar',
                        length: '30',
                        isNullable: false,
                    },
                    {
                        name: 'codigo_normalizado',
                        type: 'varchar',
                        length: '30',
                        isNullable: false,
                    },
                    {
                        name: 'nombre',
                        type: 'varchar',
                        length: '150',
                        isNullable: false,
                    },
                    {
                        name: 'estado',
                        type: 'varchar',
                        length: '20',
                        isNullable: false,
                    },
                    {
                        name: 'tipo_suelo',
                        type: 'varchar',
                        length: '30',
                        isNullable: true,
                    },
                    {
                        name: 'sistema_riego',
                        type: 'varchar',
                        length: '30',
                        isNullable: true,
                    },
                    {
                        name: 'notas',
                        type: 'varchar',
                        length: '500',
                        isNullable: true,
                    },
                    {
                        name: 'creado_en',
                        type: 'timestamptz',
                        default: 'now()',
                        isNullable: false,
                    },
                    {
                        name: 'creado_por',
                        type: 'varchar',
                        length: '120',
                        isNullable: false,
                    },
                    {
                        name: 'actualizado_en',
                        type: 'timestamptz',
                        default: 'now()',
                        isNullable: false,
                    },
                    {
                        name: 'actualizado_por',
                        type: 'varchar',
                        length: '120',
                        isNullable: false,
                    },
                    {
                        name: 'version',
                        type: 'integer',
                        default: 1,
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'lotes',
            new TableForeignKey({
                name: 'fk_lotes_chacra',
                columnNames: ['chacra_id'],
                referencedTableName: 'chacras',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
            }),
        );

        await queryRunner.createIndex(
            'lotes',
            new TableIndex({
                name: 'uq_lotes_chacra_codigo_normalizado',
                columnNames: ['chacra_id', 'codigo_normalizado'],
                isUnique: true,
            }),
        );

        await queryRunner.createIndex(
            'lotes',
            new TableIndex({
                name: 'ix_lotes_empresa_estado',
                columnNames: ['empresa_id', 'estado'],
            }),
        );

        await queryRunner.createIndex(
            'lotes',
            new TableIndex({
                name: 'ix_lotes_chacra',
                columnNames: ['chacra_id'],
            }),
        );

        // 2. Tabla versiones_geometricas_lote
        await queryRunner.createTable(
            new Table({
                name: 'versiones_geometricas_lote',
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
                        name: 'lote_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'geometria',
                        type: 'geometry',
                        spatialFeatureType: 'Polygon',
                        srid: 4326,
                        isNullable: false,
                    },
                    {
                        name: 'superficie_hectareas',
                        type: 'numeric',
                        precision: 12,
                        scale: 4,
                        isNullable: false,
                    },
                    {
                        name: 'vigente_desde',
                        type: 'timestamptz',
                        default: 'now()',
                        isNullable: false,
                    },
                    {
                        name: 'vigente_hasta',
                        type: 'timestamptz',
                        isNullable: true,
                    },
                    {
                        name: 'motivo',
                        type: 'varchar',
                        length: '255',
                        isNullable: false,
                    },
                    {
                        name: 'creado_en',
                        type: 'timestamptz',
                        default: 'now()',
                        isNullable: false,
                    },
                    {
                        name: 'creado_por',
                        type: 'varchar',
                        length: '120',
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'versiones_geometricas_lote',
            new TableForeignKey({
                name: 'fk_versiones_geometricas_lote',
                columnNames: ['lote_id'],
                referencedTableName: 'lotes',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
            }),
        );

        // Índice único parcial para la versión vigente (TER-BR-016)
        await queryRunner.query(`
            CREATE UNIQUE INDEX uq_versiones_geometricas_lote_vigente
            ON versiones_geometricas_lote (lote_id)
            WHERE vigente_hasta IS NULL;
        `);

        // Índice espacial GiST (TER-BR-014)
        await queryRunner.query(`
            CREATE INDEX sx_versiones_geometricas_lote_geometria
            ON versiones_geometricas_lote USING GIST (geometria);
        `);

        // Índice por empresa y vigencia
        await queryRunner.createIndex(
            'versiones_geometricas_lote',
            new TableIndex({
                name: 'ix_versiones_geometricas_lote_empresa_vigente',
                columnNames: ['empresa_id', 'vigente_hasta'],
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('versiones_geometricas_lote', true);
        await queryRunner.dropTable('lotes', true);
    }
}
