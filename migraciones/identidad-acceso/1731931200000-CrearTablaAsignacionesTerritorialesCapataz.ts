import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey, TableUnique } from 'typeorm';

export class CrearTablaAsignacionesTerritorialesCapataz1731931200000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: 'asignaciones_territoriales_capataz',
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
                        name: 'cuenta_empresa_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'chacra_id',
                        type: 'uuid',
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
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                    {
                        name: 'actualizado_en',
                        type: 'timestamptz',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        await queryRunner.createUniqueConstraint(
            'asignaciones_territoriales_capataz',
            new TableUnique({
                name: 'uq_asignaciones_empresa_cuenta_chacra',
                columnNames: ['empresa_id', 'cuenta_empresa_id', 'chacra_id'],
            }),
        );

        await queryRunner.createForeignKey(
            'asignaciones_territoriales_capataz',
            new TableForeignKey({
                name: 'fk_asignaciones_cuenta_empresa',
                columnNames: ['cuenta_empresa_id'],
                referencedTableName: 'cuentas_empresa',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
            }),
        );

        await queryRunner.query(
            `ALTER TABLE "asignaciones_territoriales_capataz" ADD CONSTRAINT "ck_asignaciones_estado" CHECK ("estado" IN ('ACTIVA', 'INACTIVA'))`,
        );

        await queryRunner.query(
            `ALTER TABLE "asignaciones_territoriales_capataz" ADD CONSTRAINT "ck_asignaciones_version_positiva" CHECK ("version" >= 1)`,
        );

        await queryRunner.createIndex(
            'asignaciones_territoriales_capataz',
            new TableIndex({
                name: 'ix_asignaciones_capataz_alcance',
                columnNames: ['empresa_id', 'cuenta_empresa_id', 'estado', 'chacra_id'],
            }),
        );

        await queryRunner.createIndex(
            'asignaciones_territoriales_capataz',
            new TableIndex({
                name: 'ix_asignaciones_admin_listado',
                columnNames: ['empresa_id', 'estado', 'actualizado_en', 'id'],
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('asignaciones_territoriales_capataz', true, true, true);
    }
}
