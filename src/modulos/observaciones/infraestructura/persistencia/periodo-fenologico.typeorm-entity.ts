import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn } from 'typeorm';

@Entity('observaciones_periodos_fenologicos')
@Index('ix_obs_periodos_empresa_implantacion', ['empresaId', 'implantacionId'])
@Index('ix_obs_periodos_estado', ['estadoFenologicoId'])
export class PeriodoFenologicoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'implantacion_id' })
    implantacionId!: string;

    @Column('uuid', { name: 'estado_fenologico_id' })
    estadoFenologicoId!: string;

    @Column('date', { name: 'fecha_inicio' })
    fechaInicio!: string;

    @Column('date', { name: 'fecha_fin', nullable: true })
    fechaFin!: string | null;

    @Column('text', { name: 'nota', nullable: true })
    nota!: string | null;

    @Column('varchar', { name: 'evaluacion', length: 20, nullable: true })
    evaluacion!: string | null;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;

    @Column('jsonb', { name: 'historial_correcciones', default: () => "'[]'" })
    historialCorrecciones!: Array<Record<string, unknown>>;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;
}
