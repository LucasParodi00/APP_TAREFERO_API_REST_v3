import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { HechoProductivoTypeOrmEntity } from './hecho-productivo.typeorm-entity';

@Entity('cos_versiones_hecho_productivo')
@Index('uq_cos_versiones_hecho_numero', ['hechoProductivoId', 'numero'], { unique: true })
@Index('ix_cos_versiones_empresa_estado', ['empresaId', 'estadoConfirmacion'])
export class VersionHechoProductivoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'hecho_productivo_id' })
    hechoProductivoId!: string;

    @ManyToOne(() => HechoProductivoTypeOrmEntity, (h) => h.versiones, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'hecho_productivo_id' })
    hechoProductivo!: HechoProductivoTypeOrmEntity;

    @Column('int', { name: 'numero' })
    numero!: number;

    @Column('numeric', { name: 'cantidad', precision: 12, scale: 4 })
    cantidad!: string;

    @Column('uuid', { name: 'unidad_id' })
    unidadId!: string;

    @Column('varchar', { name: 'unidad_codigo', length: 50 })
    unidadCodigo!: string;

    @Column('varchar', { name: 'unidad_simbolo', length: 20 })
    unidadSimbolo!: string;

    @Column('varchar', { name: 'unidad_magnitud', length: 50 })
    unidadMagnitud!: string;

    @Column('varchar', { name: 'estado_confirmacion', length: 20 })
    estadoConfirmacion!: string;

    @Column('timestamptz', { name: 'creado_en' })
    creadoEn!: Date;
}
