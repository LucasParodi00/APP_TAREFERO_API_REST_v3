import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CrearTablasCosechasYPesajes1732550100000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Tabla cos_cosechas
        await queryRunner.createTable(
            new Table({
                name: 'cos_cosechas',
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
                        name: 'fecha',
                        type: 'timestamptz',
                        isNullable: false,
                    },
                    {
                        name: 'responsable_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'chacra_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'lote_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'implantacion_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'ciclo_productivo_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'labor_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'estado',
                        type: 'varchar',
                        length: '30',
                        default: "'CONFIRMADA'",
                        isNullable: false,
                    },
                    {
                        name: 'observaciones',
                        type: 'text',
                        isNullable: true,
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

        await queryRunner.createIndices('cos_cosechas', [
            new TableIndex({
                name: 'ix_cos_cosechas_empresa_fecha',
                columnNames: ['empresa_id', 'fecha'],
            }),
            new TableIndex({
                name: 'ix_cos_cosechas_empresa_lote',
                columnNames: ['empresa_id', 'lote_id'],
            }),
        ]);

        // 2. Tabla cos_lineas_cosecha
        await queryRunner.createTable(
            new Table({
                name: 'cos_lineas_cosecha',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                    },
                    {
                        name: 'cosecha_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'producto_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'partida',
                        type: 'varchar',
                        length: '60',
                        isNullable: false,
                    },
                    {
                        name: 'clasificacion',
                        type: 'varchar',
                        length: '60',
                        default: "'ESTANDAR'",
                        isNullable: false,
                    },
                    {
                        name: 'cantidad_total',
                        type: 'decimal',
                        precision: 12,
                        scale: 4,
                        isNullable: false,
                    },
                    {
                        name: 'cantidad_almacenada',
                        type: 'decimal',
                        precision: 12,
                        scale: 4,
                        default: '0',
                        isNullable: false,
                    },
                    {
                        name: 'cantidad_despachada',
                        type: 'decimal',
                        precision: 12,
                        scale: 4,
                        default: '0',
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
                ],
            }),
            true,
        );

        await queryRunner.createIndices('cos_lineas_cosecha', [
            new TableIndex({
                name: 'ix_cos_lineas_cosecha_cosecha',
                columnNames: ['cosecha_id'],
            }),
            new TableIndex({
                name: 'ix_cos_lineas_cosecha_producto',
                columnNames: ['producto_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'cos_lineas_cosecha',
            new TableForeignKey({
                name: 'fk_cos_lineas_cosecha_cosecha',
                columnNames: ['cosecha_id'],
                referencedTableName: 'cos_cosechas',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // 3. Tabla cos_pesajes_cosecha
        await queryRunner.createTable(
            new Table({
                name: 'cos_pesajes_cosecha',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                    },
                    {
                        name: 'cosecha_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'empresa_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'fecha',
                        type: 'timestamptz',
                        isNullable: false,
                    },
                    {
                        name: 'peso_bruto',
                        type: 'decimal',
                        precision: 12,
                        scale: 4,
                        isNullable: false,
                    },
                    {
                        name: 'peso_tara',
                        type: 'decimal',
                        precision: 12,
                        scale: 4,
                        isNullable: false,
                    },
                    {
                        name: 'peso_neto',
                        type: 'decimal',
                        precision: 12,
                        scale: 4,
                        isNullable: false,
                    },
                    {
                        name: 'balanza',
                        type: 'varchar',
                        length: '100',
                        isNullable: false,
                    },
                    {
                        name: 'momento',
                        type: 'varchar',
                        length: '20',
                        isNullable: false,
                    },
                    {
                        name: 'ticket_archivo_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'observaciones',
                        type: 'text',
                        isNullable: true,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createIndices('cos_pesajes_cosecha', [
            new TableIndex({
                name: 'ix_cos_pesajes_cosecha_cosecha',
                columnNames: ['cosecha_id'],
            }),
            new TableIndex({
                name: 'ix_cos_pesajes_cosecha_empresa_fecha',
                columnNames: ['empresa_id', 'fecha'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'cos_pesajes_cosecha',
            new TableForeignKey({
                name: 'fk_cos_pesajes_cosecha_cosecha',
                columnNames: ['cosecha_id'],
                referencedTableName: 'cos_cosechas',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('cos_pesajes_cosecha', true);
        await queryRunner.dropTable('cos_lineas_cosecha', true);
        await queryRunner.dropTable('cos_cosechas', true);
    }
}
