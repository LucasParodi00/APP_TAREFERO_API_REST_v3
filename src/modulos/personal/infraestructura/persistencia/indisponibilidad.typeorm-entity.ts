import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn } from 'typeorm';

@Entity('indisponibilidades')
@Index('idx_indisponibilidades_empleado_fechas', ['empresaId', 'empleadoId', 'inicio', 'fin'])
export class IndisponibilidadTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'empleado_id' })
    empleadoId!: string;

    @Column('varchar', { name: 'tipo', length: 50 })
    tipo!: string;

    @Column('date', { name: 'inicio' })
    inicio!: string;

    @Column('date', { name: 'fin' })
    fin!: string;

    @Column('varchar', { name: 'mensaje_operativo', length: 1000 })
    mensajeOperativo!: string;

    @Column('uuid', { name: 'archivo_id', nullable: true })
    archivoId!: string | null;

    @Column('timestamptz', { name: 'anulada_en', nullable: true })
    anuladaEn!: Date | null;

    @Column('uuid', { name: 'anulada_por_cuenta_id', nullable: true })
    anuladaPorCuentaId!: string | null;

    @Column('varchar', { name: 'motivo_anulacion', length: 1000, nullable: true })
    motivoAnulacion!: string | null;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;
}
