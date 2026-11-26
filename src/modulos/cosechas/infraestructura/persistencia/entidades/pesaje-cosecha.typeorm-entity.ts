import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { CosechaTypeOrmEntity } from './cosecha.typeorm-entity';

@Entity('cos_pesajes_cosecha')
@Index('ix_cos_pesajes_cosecha_cosecha', ['cosechaId'])
@Index('ix_cos_pesajes_cosecha_empresa_fecha', ['empresaId', 'fecha'])
export class PesajeCosechaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'cosecha_id' })
    cosechaId!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('timestamptz')
    fecha!: Date;

    @Column('decimal', {
        name: 'peso_bruto',
        precision: 12,
        scale: 4,
        transformer: {
            to: (v: number) => v,
            from: (v: string) => parseFloat(v),
        },
    })
    pesoBruto!: number;

    @Column('decimal', {
        name: 'peso_tara',
        precision: 12,
        scale: 4,
        transformer: {
            to: (v: number) => v,
            from: (v: string) => parseFloat(v),
        },
    })
    pesoTara!: number;

    @Column('decimal', {
        name: 'peso_neto',
        precision: 12,
        scale: 4,
        transformer: {
            to: (v: number) => v,
            from: (v: string) => parseFloat(v),
        },
    })
    pesoNeto!: number;

    @Column({ length: 100 })
    balanza!: string;

    @Column({ length: 20 })
    momento!: string;

    @Column('uuid', { name: 'ticket_archivo_id', nullable: true })
    ticketArchivoId?: string;

    @Column('text', { nullable: true })
    observaciones?: string;

    @ManyToOne(() => CosechaTypeOrmEntity, (c) => c.pesajes, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'cosecha_id' })
    cosecha!: CosechaTypeOrmEntity;
}
