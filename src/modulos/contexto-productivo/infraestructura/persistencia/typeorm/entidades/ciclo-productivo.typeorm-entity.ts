import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CampanaTypeOrmEntity } from './campana.typeorm-entity';

@Entity('ciclos_productivos')
@Index('idx_ciclos_implantacion_estado', ['implantacionId', 'estado'])
@Index('idx_ciclos_campana', ['campanaId'])
export class CicloProductivoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'campana_id' })
    campanaId!: string;

    @Column('uuid', { name: 'implantacion_id' })
    implantacionId!: string;

    @Column('uuid', { name: 'lote_id' })
    loteId!: string;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @Column('varchar', { name: 'fecha_inicio', length: 10 })
    fechaInicio!: string;

    @Column('varchar', { name: 'fecha_fin', length: 10, nullable: true })
    fechaFin!: string | null;

    @Column('text', { name: 'motivo_finalizacion', nullable: true })
    motivoFinalizacion!: string | null;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @ManyToOne(() => CampanaTypeOrmEntity, (campana) => campana.ciclos, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'campana_id' })
    campana!: CampanaTypeOrmEntity;
}
