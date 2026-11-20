import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class CrearTablasContextoProductivo1732100000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. CULTIVOS
        await queryRunner.createTable(
            new Table({
                name: 'cultivos',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'codigo', type: 'varchar', length: '50', isNullable: false },
                    { name: 'nombre', type: 'varchar', length: '150', isNullable: false },
                    { name: 'nombre_normalizado', type: 'varchar', length: '150', isNullable: false },
                    { name: 'descripcion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'version', type: 'int', default: 1 },
                ],
                indices: [
                    new TableIndex({ name: 'uq_cultivos_codigo', columnNames: ['codigo'], isUnique: true }),
                    new TableIndex({
                        name: 'uq_cultivos_nombre_normalizado',
                        columnNames: ['nombre_normalizado'],
                        isUnique: true,
                    }),
                ],
            }),
            true,
        );

        // 2. VARIEDADES
        await queryRunner.createTable(
            new Table({
                name: 'variedades',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'cultivo_id', type: 'uuid', isNullable: false },
                    { name: 'codigo', type: 'varchar', length: '50', isNullable: false },
                    { name: 'nombre', type: 'varchar', length: '150', isNullable: false },
                    { name: 'nombre_normalizado', type: 'varchar', length: '150', isNullable: false },
                    { name: 'descripcion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'version', type: 'int', default: 1 },
                ],
                foreignKeys: [
                    new TableForeignKey({
                        columnNames: ['cultivo_id'],
                        referencedTableName: 'cultivos',
                        referencedColumnNames: ['id'],
                        onDelete: 'RESTRICT',
                    }),
                ],
                indices: [
                    new TableIndex({
                        name: 'uq_variedades_cultivo_codigo',
                        columnNames: ['cultivo_id', 'codigo'],
                        isUnique: true,
                    }),
                    new TableIndex({
                        name: 'uq_variedades_cultivo_nombre_normalizado',
                        columnNames: ['cultivo_id', 'nombre_normalizado'],
                        isUnique: true,
                    }),
                ],
            }),
            true,
        );

        // 3. PERFILES DE CULTIVO
        await queryRunner.createTable(
            new Table({
                name: 'perfiles_cultivo',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'cultivo_id', type: 'uuid', isNullable: false },
                    { name: 'alcance', type: 'varchar', length: '20', isNullable: false },
                    { name: 'empresa_id', type: 'uuid', isNullable: true },
                    { name: 'lote_id', type: 'uuid', isNullable: true },
                    { name: 'nombre', type: 'varchar', length: '150', isNullable: false },
                    { name: 'descripcion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'version', type: 'int', default: 1 },
                ],
                foreignKeys: [
                    new TableForeignKey({
                        columnNames: ['cultivo_id'],
                        referencedTableName: 'cultivos',
                        referencedColumnNames: ['id'],
                        onDelete: 'RESTRICT',
                    }),
                ],
                indices: [
                    new TableIndex({
                        name: 'ix_perfiles_cultivo_alcance',
                        columnNames: ['cultivo_id', 'alcance', 'empresa_id', 'lote_id'],
                    }),
                ],
            }),
            true,
        );

        // 4. VERSIONES DE PERFIL
        await queryRunner.createTable(
            new Table({
                name: 'versiones_perfil_cultivo',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'perfil_id', type: 'uuid', isNullable: false },
                    { name: 'numero', type: 'int', isNullable: false },
                    { name: 'version_padre_id', type: 'uuid', isNullable: true },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                ],
                foreignKeys: [
                    new TableForeignKey({
                        columnNames: ['perfil_id'],
                        referencedTableName: 'perfiles_cultivo',
                        referencedColumnNames: ['id'],
                        onDelete: 'RESTRICT',
                    }),
                ],
                indices: [
                    new TableIndex({
                        name: 'uq_versiones_perfil_numero',
                        columnNames: ['perfil_id', 'numero'],
                        isUnique: true,
                    }),
                ],
            }),
            true,
        );

        // Índice parcial: como máximo una versión PUBLICADA por perfil (CUL-BR-006)
        await queryRunner.query(
            `CREATE UNIQUE INDEX uq_version_perfil_publicada ON versiones_perfil_cultivo (perfil_id) WHERE estado = 'PUBLICADA'`,
        );

        // 5. CAMPOS DE PERFIL
        await queryRunner.createTable(
            new Table({
                name: 'campos_perfil',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'version_perfil_id', type: 'uuid', isNullable: false },
                    { name: 'codigo', type: 'varchar', length: '100', isNullable: false },
                    { name: 'nombre', type: 'varchar', length: '150', isNullable: false },
                    { name: 'descripcion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'destino', type: 'varchar', length: '20', isNullable: false },
                    { name: 'tipo', type: 'varchar', length: '20', isNullable: false },
                    { name: 'obligatorio', type: 'boolean', isNullable: false },
                    { name: 'unidad_id', type: 'uuid', isNullable: true },
                    { name: 'validaciones', type: 'jsonb', isNullable: true },
                    { name: 'orden', type: 'int', isNullable: false },
                    { name: 'activo', type: 'boolean', default: true },
                ],
                foreignKeys: [
                    new TableForeignKey({
                        columnNames: ['version_perfil_id'],
                        referencedTableName: 'versiones_perfil_cultivo',
                        referencedColumnNames: ['id'],
                        onDelete: 'CASCADE',
                    }),
                ],
                indices: [
                    new TableIndex({
                        name: 'uq_campos_perfil_version_codigo',
                        columnNames: ['version_perfil_id', 'codigo'],
                        isUnique: true,
                    }),
                ],
            }),
            true,
        );

        // 6. HABILITACIONES DE CULTIVO POR EMPRESA
        await queryRunner.createTable(
            new Table({
                name: 'habilitaciones_cultivo_empresa',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'cultivo_id', type: 'uuid', isNullable: false },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                ],
                foreignKeys: [
                    new TableForeignKey({
                        columnNames: ['cultivo_id'],
                        referencedTableName: 'cultivos',
                        referencedColumnNames: ['id'],
                        onDelete: 'RESTRICT',
                    }),
                ],
                indices: [
                    new TableIndex({
                        name: 'uq_hab_cultivo_empresa',
                        columnNames: ['empresa_id', 'cultivo_id'],
                        isUnique: true,
                    }),
                ],
            }),
            true,
        );

        // 7. HABILITACIONES DE VARIEDAD POR EMPRESA
        await queryRunner.createTable(
            new Table({
                name: 'habilitaciones_variedad_empresa',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'variedad_id', type: 'uuid', isNullable: false },
                    { name: 'cultivo_id', type: 'uuid', isNullable: false },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                ],
                foreignKeys: [
                    new TableForeignKey({
                        columnNames: ['variedad_id'],
                        referencedTableName: 'variedades',
                        referencedColumnNames: ['id'],
                        onDelete: 'RESTRICT',
                    }),
                    new TableForeignKey({
                        columnNames: ['cultivo_id'],
                        referencedTableName: 'cultivos',
                        referencedColumnNames: ['id'],
                        onDelete: 'RESTRICT',
                    }),
                ],
                indices: [
                    new TableIndex({
                        name: 'uq_hab_variedad_empresa',
                        columnNames: ['empresa_id', 'variedad_id'],
                        isUnique: true,
                    }),
                ],
            }),
            true,
        );

        // 8. ESTADOS FENOLÓGICOS
        await queryRunner.createTable(
            new Table({
                name: 'estados_fenologicos',
                columns: [
                    { name: 'id', type: 'uuid', isPrimary: true },
                    { name: 'empresa_id', type: 'uuid', isNullable: false },
                    { name: 'cultivo_id', type: 'uuid', isNullable: false },
                    { name: 'codigo', type: 'varchar', length: '50', isNullable: false },
                    { name: 'nombre', type: 'varchar', length: '150', isNullable: false },
                    { name: 'descripcion', type: 'varchar', length: '1000', isNullable: true },
                    { name: 'orden', type: 'int', isNullable: false },
                    { name: 'estado', type: 'varchar', length: '20', isNullable: false },
                    { name: 'creado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                    { name: 'actualizado_en', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
                ],
                foreignKeys: [
                    new TableForeignKey({
                        columnNames: ['cultivo_id'],
                        referencedTableName: 'cultivos',
                        referencedColumnNames: ['id'],
                        onDelete: 'RESTRICT',
                    }),
                ],
                indices: [
                    new TableIndex({
                        name: 'uq_estados_fenologicos_empresa_cultivo_codigo',
                        columnNames: ['empresa_id', 'cultivo_id', 'codigo'],
                        isUnique: true,
                    }),
                    new TableIndex({
                        name: 'uq_estados_fenologicos_empresa_cultivo_orden',
                        columnNames: ['empresa_id', 'cultivo_id', 'orden'],
                        isUnique: true,
                    }),
                ],
            }),
            true,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('estados_fenologicos', true, true, true);
        await queryRunner.dropTable('habilitaciones_variedad_empresa', true, true, true);
        await queryRunner.dropTable('habilitaciones_cultivo_empresa', true, true, true);
        await queryRunner.dropTable('campos_perfil', true, true, true);
        await queryRunner.query(`DROP INDEX IF EXISTS uq_version_perfil_publicada`);
        await queryRunner.dropTable('versiones_perfil_cultivo', true, true, true);
        await queryRunner.dropTable('perfiles_cultivo', true, true, true);
        await queryRunner.dropTable('variedades', true, true, true);
        await queryRunner.dropTable('cultivos', true, true, true);
    }
}
