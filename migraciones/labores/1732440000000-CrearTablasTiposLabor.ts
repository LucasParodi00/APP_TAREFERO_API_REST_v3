import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CrearTablasTiposLabor1732440000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: 'lab_tipos_labor',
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
                        name: 'codigo',
                        type: 'varchar',
                        length: '50',
                        isNullable: false,
                    },
                    {
                        name: 'nombre',
                        type: 'varchar',
                        length: '150',
                        isNullable: false,
                    },
                    {
                        name: 'descripcion',
                        type: 'varchar',
                        length: '1000',
                        isNullable: true,
                    },
                    {
                        name: 'contextos_requeridos',
                        type: 'jsonb',
                        default: "'[]'",
                        isNullable: false,
                    },
                    {
                        name: 'estado',
                        type: 'varchar',
                        length: '20',
                        isNullable: false,
                    },
                    {
                        name: 'version',
                        type: 'int',
                        default: 1,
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

        await queryRunner.createIndices('lab_tipos_labor', [
            new TableIndex({
                name: 'uq_lab_tipos_labor_empresa_codigo',
                columnNames: ['empresa_id', 'codigo'],
                isUnique: true,
            }),
            new TableIndex({
                name: 'uq_lab_tipos_labor_empresa_nombre',
                columnNames: ['empresa_id', 'nombre'],
                isUnique: true,
            }),
            new TableIndex({
                name: 'ix_lab_tipos_labor_empresa_estado',
                columnNames: ['empresa_id', 'estado'],
            }),
        ]);

        await queryRunner.createTable(
            new Table({
                name: 'lab_magnitudes_tipo_labor',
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
                        name: 'tipo_labor_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'magnitud',
                        type: 'varchar',
                        length: '30',
                        isNullable: false,
                    },
                    {
                        name: 'unidad_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'requerida_para_confirmar',
                        type: 'boolean',
                        default: false,
                        isNullable: false,
                    },
                    {
                        name: 'permite_atribucion_individual',
                        type: 'boolean',
                        default: false,
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createIndices('lab_magnitudes_tipo_labor', [
            new TableIndex({
                name: 'ix_lab_magnitudes_tipo_labor_tipo',
                columnNames: ['tipo_labor_id'],
            }),
            new TableIndex({
                name: 'ix_lab_magnitudes_tipo_labor_empresa',
                columnNames: ['empresa_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'lab_magnitudes_tipo_labor',
            new TableForeignKey({
                name: 'fk_lab_magnitudes_tipo_labor_tipo',
                columnNames: ['tipo_labor_id'],
                referencedTableName: 'lab_tipos_labor',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('lab_magnitudes_tipo_labor', true);
        await queryRunner.dropTable('lab_tipos_labor', true);
    }
}
