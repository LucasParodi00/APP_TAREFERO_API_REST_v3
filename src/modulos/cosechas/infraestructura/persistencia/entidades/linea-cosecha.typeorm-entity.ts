import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { CosechaTypeOrmEntity } from './cosecha.typeorm-entity';

@Entity('cos_lineas_cosecha')
@Index('ix_cos_lineas_cosecha_cosecha', ['cosechaId'])
@Index('ix_cos_lineas_cosecha_producto', ['productoId'])
export class LineaCosechaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'cosecha_id' })
    cosechaId!: string;

    @Column('uuid', { name: 'producto_id' })
    productoId!: string;

    @Column({ length: 60 })
    partida!: string;

    @Column({ length: 60, default: 'ESTANDAR' })
    clasificacion!: string;

    @Column('decimal', {
        name: 'cantidad_total',
        precision: 12,
        scale: 4,
        transformer: {
            to: (v: number) => v,
            from: (v: string) => parseFloat(v),
        },
    })
    cantidadTotal!: number;

    @Column('decimal', {
        name: 'cantidad_almacenada',
        precision: 12,
        scale: 4,
        default: 0,
        transformer: {
            to: (v: number) => v,
            from: (v: string) => parseFloat(v),
        },
    })
    cantidadAlmacenada!: number;

    @Column('decimal', {
        name: 'cantidad_despachada',
        precision: 12,
        scale: 4,
        default: 0,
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

    @ManyToOne(() => CosechaTypeOrmEntity, (c) => c.lineas, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'cosecha_id' })
    cosecha!: CosechaTypeOrmEntity;
}
