import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AgregarMotivoAnulacionEjecucionLabor1732650000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn(
            'lab_ejecuciones_labor',
            new TableColumn({
                name: 'motivo_anulacion',
                type: 'varchar',
                length: '1000',
                isNullable: true,
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('lab_ejecuciones_labor', 'motivo_anulacion');
    }
}
