import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CrearTablasHechosProductivos1732550000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Tabla cos_hechos_productivos
        await queryRunner.createTable(
            new Table({
                name: 'cos_hechos_productivos',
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
                        name: 'origen_cosecha_produccion_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'empleado_id',
                        type: 'uuid',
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

        await queryRunner.createIndices('cos_hechos_productivos', [
            new TableIndex({
                name: 'ix_cos_hechos_productivos_empresa_empleado',
                columnNames: ['empresa_id', 'empleado_id'],
            }),
            new TableIndex({
                name: 'ix_cos_hechos_productivos_empresa_origen',
                columnNames: ['empresa_id', 'origen_cosecha_produccion_id'],
            }),
        ]);

        // 2. Tabla cos_versiones_hecho_productivo
        await queryRunner.createTable(
            new Table({
                name: 'cos_versiones_hecho_productivo',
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
                        name: 'hecho_productivo_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'numero',
                        type: 'int',
                        isNullable: false,
                    },
                    {
                        name: 'cantidad',
                        type: 'numeric',
                        precision: 12,
                        scale: 4,
                        isNullable: false,
                    },
                    {
                        name: 'unidad_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'unidad_codigo',
                        type: 'varchar',
                        length: '50',
                        isNullable: false,
                    },
                    {
                        name: 'unidad_simbolo',
                        type: 'varchar',
                        length: '20',
                        isNullable: false,
                    },
                    {
                        name: 'unidad_magnitud',
                        type: 'varchar',
                        length: '50',
                        isNullable: false,
                    },
                    {
                        name: 'estado_confirmacion',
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
                ],
            }),
            true,
        );

        await queryRunner.createIndices('cos_versiones_hecho_productivo', [
            new TableIndex({
                name: 'uq_cos_versiones_hecho_numero',
                columnNames: ['hecho_productivo_id', 'numero'],
                isUnique: true,
            }),
            new TableIndex({
                name: 'ix_cos_versiones_empresa_estado',
                columnNames: ['empresa_id', 'estado_confirmacion'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'cos_versiones_hecho_productivo',
            new TableForeignKey({
                name: 'fk_cos_versiones_hecho',
                columnNames: ['hecho_productivo_id'],
                referencedTableName: 'cos_hechos_productivos',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // 3. Tabla cos_eventos_hecho_productivo
        await queryRunner.createTable(
            new Table({
                name: 'cos_eventos_hecho_productivo',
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
                        name: 'hecho_productivo_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'version_afectada_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'version_sustituta_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'tipo',
                        type: 'varchar',
                        length: '20',
                        isNullable: false,
                    },
                    {
                        name: 'actor_cuenta_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'fecha',
                        type: 'timestamptz',
                        isNullable: false,
                    },
                    {
                        name: 'motivo',
                        type: 'varchar',
                        length: '500',
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createIndex(
            'cos_eventos_hecho_productivo',
            new TableIndex({
                name: 'ix_cos_eventos_hecho',
                columnNames: ['hecho_productivo_id'],
            }),
        );

        await queryRunner.createForeignKey(
            'cos_eventos_hecho_productivo',
            new TableForeignKey({
                name: 'fk_cos_eventos_hecho',
                columnNames: ['hecho_productivo_id'],
                referencedTableName: 'cos_hechos_productivos',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('cos_eventos_hecho_productivo', true, true, true);
        await queryRunner.dropTable('cos_versiones_hecho_productivo', true, true, true);
        await queryRunner.dropTable('cos_hechos_productivos', true, true, true);
    }
}
