import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CrearTablasEntregasYConciliacion1732550200000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Tabla cos_entregas_cosecha
        await queryRunner.createTable(
            new Table({
                name: 'cos_entregas_cosecha',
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
                        name: 'numero_remito',
                        type: 'varchar',
                        length: '60',
                        isNullable: false,
                    },
                    {
                        name: 'destino_tercero_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'fecha_salida',
                        type: 'timestamptz',
                        isNullable: false,
                    },
                    {
                        name: 'chofer_nombre',
                        type: 'varchar',
                        length: '150',
                        isNullable: true,
                    },
                    {
                        name: 'vehiculo_patente',
                        type: 'varchar',
                        length: '30',
                        isNullable: true,
                    },
                    {
                        name: 'transportista_tercero_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'estado',
                        type: 'varchar',
                        length: '30',
                        default: "'DESPACHADO'",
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

        await queryRunner.createIndices('cos_entregas_cosecha', [
            new TableIndex({
                name: 'ix_cos_entregas_empresa_fecha',
                columnNames: ['empresa_id', 'fecha_salida'],
            }),
            new TableIndex({
                name: 'ix_cos_entregas_empresa_destino',
                columnNames: ['empresa_id', 'destino_tercero_id'],
            }),
        ]);

        // 2. Tabla cos_lineas_entrega
        await queryRunner.createTable(
            new Table({
                name: 'cos_lineas_entrega',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                    },
                    {
                        name: 'entrega_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'linea_cosecha_id',
                        type: 'uuid',
                        isNullable: false,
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
                        name: 'cantidad_despachada',
                        type: 'decimal',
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
                ],
            }),
            true,
        );

        await queryRunner.createIndices('cos_lineas_entrega', [
            new TableIndex({
                name: 'ix_cos_lineas_entrega_entrega',
                columnNames: ['entrega_id'],
            }),
            new TableIndex({
                name: 'ix_cos_lineas_entrega_linea_cosecha',
                columnNames: ['linea_cosecha_id'],
            }),
        ]);

        await queryRunner.createForeignKey(
            'cos_lineas_entrega',
            new TableForeignKey({
                name: 'fk_cos_lineas_entrega_entrega',
                columnNames: ['entrega_id'],
                referencedTableName: 'cos_entregas_cosecha',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // 3. Tabla cos_recepciones_conciliacion
        await queryRunner.createTable(
            new Table({
                name: 'cos_recepciones_conciliacion',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                    },
                    {
                        name: 'entrega_id',
                        type: 'uuid',
                        isNullable: false,
                        isUnique: true,
                    },
                    {
                        name: 'fecha_recepcion',
                        type: 'timestamptz',
                        isNullable: false,
                    },
                    {
                        name: 'cantidad_aceptada',
                        type: 'decimal',
                        precision: 12,
                        scale: 4,
                        isNullable: false,
                    },
                    {
                        name: 'cantidad_diferencia',
                        type: 'decimal',
                        precision: 12,
                        scale: 4,
                        default: '0',
                        isNullable: false,
                    },
                    {
                        name: 'motivo_diferencia',
                        type: 'text',
                        isNullable: true,
                    },
                    {
                        name: 'ticket_destino_archivo_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createForeignKey(
            'cos_recepciones_conciliacion',
            new TableForeignKey({
                name: 'fk_cos_recepciones_conciliacion_entrega',
                columnNames: ['entrega_id'],
                referencedTableName: 'cos_entregas_cosecha',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('cos_recepciones_conciliacion', true);
        await queryRunner.dropTable('cos_lineas_entrega', true);
        await queryRunner.dropTable('cos_entregas_cosecha', true);
    }
}
