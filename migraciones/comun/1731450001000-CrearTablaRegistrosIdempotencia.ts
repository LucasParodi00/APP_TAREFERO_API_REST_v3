import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CrearTablaRegistrosIdempotencia1731450001000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: 'registros_idempotencia',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                    },
                    {
                        name: 'empresa_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'actor_id',
                        type: 'varchar',
                        length: '128',
                        isNullable: false,
                    },
                    {
                        name: 'operacion',
                        type: 'varchar',
                        length: '128',
                        isNullable: false,
                    },
                    {
                        name: 'clave',
                        type: 'varchar',
                        length: '255',
                        isNullable: false,
                    },
                    {
                        name: 'huella',
                        type: 'char',
                        length: '64',
                        isNullable: false,
                    },
                    {
                        name: 'estado',
                        type: 'varchar',
                        length: '32',
                        isNullable: false,
                    },
                    {
                        name: 'codigo_estado',
                        type: 'int',
                        isNullable: true,
                    },
                    {
                        name: 'cuerpo_respuesta',
                        type: 'jsonb',
                        isNullable: true,
                    },
                    {
                        name: 'cabeceras_respuesta',
                        type: 'jsonb',
                        isNullable: true,
                    },
                    {
                        name: 'creado_en',
                        type: 'timestamptz',
                        isNullable: false,
                        default: 'NOW()',
                    },
                    {
                        name: 'expira_en',
                        type: 'timestamptz',
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        // Índice único compuesto con COALESCE para empresa_id nullable
        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS uq_idempotencia_empresa_actor_op_clave
            ON registros_idempotencia (
                COALESCE(empresa_id, '00000000-0000-0000-0000-000000000000'::uuid),
                actor_id,
                operacion,
                clave
            );
        `);

        // Índice de retención para limpieza rápida por lotes
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS idx_registros_idempotencia_expiracion
            ON registros_idempotencia (expira_en, estado);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('registros_idempotencia', true);
    }
}
