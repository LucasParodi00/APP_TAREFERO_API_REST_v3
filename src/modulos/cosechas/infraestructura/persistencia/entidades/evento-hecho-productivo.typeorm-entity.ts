import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { HechoProductivoTypeOrmEntity } from './hecho-productivo.typeorm-entity';

@Entity('cos_eventos_hecho_productivo')
@Index('ix_cos_eventos_hecho', ['hechoProductivoId'])
export class EventoHechoProductivoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'hecho_productivo_id' })
    hechoProductivoId!: string;

    @ManyToOne(() => HechoProductivoTypeOrmEntity, (h) => h.eventos, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'hecho_productivo_id' })
    hechoProductivo!: HechoProductivoTypeOrmEntity;

    @Column('uuid', { name: 'version_afectada_id' })
    versionAfectadaId!: string;

    @Column('uuid', { name: 'version_sustituta_id', nullable: true })
    versionSustitutaId!: string | null;

    @Column('varchar', { name: 'tipo', length: 20 })
    tipo!: string;

    @Column('uuid', { name: 'actor_cuenta_id' })
    actorCuentaId!: string;

    @Column('timestamptz', { name: 'fecha' })
    fecha!: Date;

    @Column('varchar', { name: 'motivo', length: 500 })
    motivo!: string;
}
