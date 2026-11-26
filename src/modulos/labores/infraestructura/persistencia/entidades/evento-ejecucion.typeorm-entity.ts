import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import type { EjecucionLaborTypeOrmEntity } from './ejecucion-labor.typeorm-entity';

@Entity('lab_eventos_ejecucion')
@Index('ix_lab_eventos_ejecucion_ejecucion', ['ejecucionLaborId'])
@Index('ix_lab_eventos_ejecucion_empresa', ['empresaId'])
export class EventoEjecucionTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'ejecucion_labor_id' })
    ejecucionLaborId!: string;

    @Column('varchar', { name: 'tipo_evento', length: 30 })
    tipoEvento!: string;

    @Column('uuid', { name: 'cuenta_id' })
    cuentaId!: string;

    @CreateDateColumn({ name: 'ocurrido_en', type: 'timestamptz' })
    ocurridoEn!: Date;

    @Column('varchar', { name: 'motivo', length: 1000, nullable: true })
    motivo!: string | null;

    @ManyToOne('EjecucionLaborTypeOrmEntity', (e: EjecucionLaborTypeOrmEntity) => e.eventos, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'ejecucion_labor_id' })
    ejecucionLabor?: EjecucionLaborTypeOrmEntity;
}
