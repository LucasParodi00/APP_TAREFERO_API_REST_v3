import { Entity, PrimaryColumn, Column, Index, CreateDateColumn } from 'typeorm';

@Entity('observaciones_seguimientos')
@Index('ix_obs_seguimientos_observacion', ['observacionId'])
@Index('ix_obs_seguimientos_empresa', ['empresaId'])
export class SeguimientoSanitarioTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'observacion_id' })
    observacionId!: string;

    @Column('timestamptz', { name: 'fecha_hora' })
    fechaHora!: Date;

    @Column('text', { name: 'evaluacion' })
    evaluacion!: string;

    @Column('varchar', { name: 'evolucion', length: 20 })
    evolucion!: string;

    @Column('uuid', { name: 'registrado_por_cuenta_id' })
    registradoPorCuentaId!: string;

    @Column('jsonb', { name: 'archivo_ids', default: () => "'[]'" })
    archivoIds!: string[];

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;
}
