import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CampanaTypeOrmEntity } from './campana.typeorm-entity';

@Entity('alcances_campana')
@Index('idx_alcance_campana_lote', ['campanaId', 'loteId'])
export class AlcanceCampanaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'campana_id' })
    campanaId!: string;

    @Column('uuid', { name: 'lote_id' })
    loteId!: string;

    @Column('uuid', { name: 'implantacion_id', nullable: true })
    implantacionId!: string | null;

    @Column('varchar', { name: 'origen', length: 20 })
    origen!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @ManyToOne(() => CampanaTypeOrmEntity, (campana) => campana.alcances, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'campana_id' })
    campana!: CampanaTypeOrmEntity;
}
