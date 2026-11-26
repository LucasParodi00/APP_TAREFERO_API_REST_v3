import { Entity, PrimaryColumn, Column, OneToMany, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { LineaCosechaTypeOrmEntity } from './linea-cosecha.typeorm-entity';
import { PesajeCosechaTypeOrmEntity } from './pesaje-cosecha.typeorm-entity';

@Entity('cos_cosechas')
@Index('ix_cos_cosechas_empresa_fecha', ['empresaId', 'fecha'])
@Index('ix_cos_cosechas_empresa_lote', ['empresaId', 'loteId'])
export class CosechaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('timestamptz')
    fecha!: Date;

    @Column('uuid', { name: 'responsable_id' })
    responsableId!: string;

    @Column('uuid', { name: 'chacra_id' })
    chacraId!: string;

    @Column('uuid', { name: 'lote_id' })
    loteId!: string;

    @Column('uuid', { name: 'implantacion_id' })
    implantacionId!: string;

    @Column('uuid', { name: 'ciclo_productivo_id' })
    cicloProductivoId!: string;

    @Column('uuid', { name: 'labor_id', nullable: true })
    laborId?: string;

    @Column({ length: 30, default: 'CONFIRMADA' })
    estado!: string;

    @Column('text', { nullable: true })
    observaciones?: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @OneToMany(() => LineaCosechaTypeOrmEntity, (l) => l.cosecha, {
        cascade: true,
        eager: true,
    })
    lineas!: LineaCosechaTypeOrmEntity[];

    @OneToMany(() => PesajeCosechaTypeOrmEntity, (p) => p.cosecha, {
        cascade: true,
        eager: true,
    })
    pesajes!: PesajeCosechaTypeOrmEntity[];
}
