import { Entity, PrimaryColumn, Column, Index, CreateDateColumn } from 'typeorm';
import type { GeoJsonPolygon } from '../../dominio/objetos-valor';

@Entity('versiones_geometricas_lote')
@Index('ix_versiones_geometricas_lote_empresa_vigente', ['empresaId', 'vigenteHasta'])
@Index('ix_versiones_geometricas_lote_lote', ['loteId'])
export class VersionGeometricaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'lote_id' })
    loteId!: string;

    @Column('geometry', {
        name: 'geometria',
        spatialFeatureType: 'Polygon',
        srid: 4326,
    })
    geometria!: GeoJsonPolygon | string;

    @Column('numeric', {
        name: 'superficie_hectareas',
        precision: 12,
        scale: 4,
        transformer: {
            to: (val: number) => val,
            from: (val: string | number) => (typeof val === 'string' ? parseFloat(val) : val),
        },
    })
    superficieHectareas!: number;

    @Column('timestamptz', { name: 'vigente_desde' })
    vigenteDesde!: Date;

    @Column('timestamptz', { name: 'vigente_hasta', nullable: true })
    vigenteHasta!: Date | null;

    @Column('varchar', { name: 'motivo', length: 255 })
    motivo!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @Column('varchar', { name: 'creado_por', length: 120 })
    creadoPor!: string;
}
