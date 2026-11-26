import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import type { ParticipacionLaborTypeOrmEntity } from './participacion-labor.typeorm-entity';

@Entity('lab_intervalos_participacion')
@Index('ix_lab_intervalos_participacion_participacion', ['participacionId'])
export class IntervaloParticipacionTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'participacion_id' })
    participacionId!: string;

    @Column('timestamptz', { name: 'inicio' })
    inicio!: Date;

    @Column('timestamptz', { name: 'fin', nullable: true })
    fin!: Date | null;

    @ManyToOne('ParticipacionLaborTypeOrmEntity', (p: ParticipacionLaborTypeOrmEntity) => p.intervalos, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'participacion_id' })
    participacion?: ParticipacionLaborTypeOrmEntity;
}
