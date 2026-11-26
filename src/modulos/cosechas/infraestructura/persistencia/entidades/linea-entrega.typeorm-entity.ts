import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { EntregaCosechaTypeOrmEntity } from './entrega-cosecha.typeorm-entity';

@Entity('cos_lineas_entrega')
@Index('ix_cos_lineas_entrega_entrega', ['entregaId'])
@Index('ix_cos_lineas_entrega_linea_cosecha', ['lineaCosechaId'])
export class LineaEntregaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'entrega_id' })
    entregaId!: string;

    @Column('uuid', { name: 'linea_cosecha_id' })
    lineaCosechaId!: string;

    @Column('uuid', { name: 'cosecha_id' })
    cosechaId!: string;

    @Column('uuid', { name: 'producto_id' })
    productoId!: string;

    @Column({ length: 60 })
    partida!: string;

    @Column('decimal', {
        name: 'cantidad_despachada',
        precision: 12,
        scale: 4,
        transformer: {
            to: (v: number) => v,
            from: (v: string) => parseFloat(v),
        },
    })
    cantidadDespachada!: number;

    @Column('uuid', { name: 'unidad_id' })
    unidadId!: string;

    @Column({ name: 'unidad_codigo', length: 50 })
    unidadCodigo!: string;

    @Column({ name: 'unidad_simbolo', length: 20 })
    unidadSimbolo!: string;

    @Column({ name: 'unidad_magnitud', length: 50 })
    unidadMagnitud!: string;

    @ManyToOne(() => EntregaCosechaTypeOrmEntity, (e) => e.lineas, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'entrega_id' })
    entrega!: EntregaCosechaTypeOrmEntity;
}
