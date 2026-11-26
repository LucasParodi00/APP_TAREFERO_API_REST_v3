import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('observaciones_problemas_sanitarios')
@Index('ix_obs_problemas_empresa_estado', ['empresaId', 'estado'])
export class ProblemaSanitarioTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('varchar', { name: 'nombre', length: 100 })
    nombre!: string;

    @Column('text', { name: 'descripcion', nullable: true })
    descripcion!: string | null;

    @Column('jsonb', { name: 'cultivo_ids' })
    cultivoIds!: string[];

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;
}
