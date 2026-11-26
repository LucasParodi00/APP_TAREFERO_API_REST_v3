import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn, Index } from 'typeorm';
import { EntregaCosechaTypeOrmEntity } from './entrega-cosecha.typeorm-entity';

@Entity('cos_recepciones_conciliacion')
@Index('ix_cos_recepciones_conciliacion_entrega', ['entregaId'], { unique: true })
export class RecepcionConciliacionTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'entrega_id' })
    entregaId!: string;

    @Column('timestamptz', { name: 'fecha_recepcion' })
    fechaRecepcion!: Date;

    @Column('decimal', {
        name: 'cantidad_aceptada',
        precision: 12,
        scale: 4,
        transformer: {
            to: (v: number) => v,
            from: (v: string) => parseFloat(v),
        },
    })
    cantidadAceptada!: number;

    @Column('decimal', {
        name: 'cantidad_diferencia',
        precision: 12,
        scale: 4,
        default: 0,
        transformer: {
            to: (v: number) => v,
            from: (v: string) => parseFloat(v),
        },
    })
    cantidadDiferencia!: number;

    @Column('text', { name: 'motivo_diferencia', nullable: true })
    motivoDiferencia?: string;

    @Column('uuid', { name: 'ticket_destino_archivo_id', nullable: true })
    ticketDestinoArchivoId?: string;

    @OneToOne(() => EntregaCosechaTypeOrmEntity, (e) => e.recepcion, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'entrega_id' })
    entrega!: EntregaCosechaTypeOrmEntity;
}
