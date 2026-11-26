import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import type { VersionEjecucionTypeOrmEntity } from './version-ejecucion.typeorm-entity';

@Entity('lab_consumos_labor')
@Index('ix_lab_consumos_labor_version', ['versionEjecucionId'])
@Index('ix_lab_consumos_labor_empresa_articulo', ['empresaId', 'articuloId'])
export class ConsumoLaborTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'version_ejecucion_id' })
    versionEjecucionId!: string;

    @Column('uuid', { name: 'articulo_id' })
    articuloId!: string;

    @Column('uuid', { name: 'almacen_id' })
    almacenId!: string;

    @Column('uuid', { name: 'partida_id', nullable: true })
    partidaId!: string | null;

    @Column('numeric', { name: 'cantidad', precision: 18, scale: 4 })
    cantidad!: string | number;

    @Column('uuid', { name: 'unidad_id' })
    unidadId!: string;

    @Column('varchar', { name: 'estado', length: 30 })
    estado!: string;

    @Column('varchar', { name: 'motivo_rechazo', length: 1000, nullable: true })
    motivoRechazo!: string | null;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @ManyToOne('VersionEjecucionTypeOrmEntity', (v: VersionEjecucionTypeOrmEntity) => v.consumos, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'version_ejecucion_id' })
    versionEjecucion?: VersionEjecucionTypeOrmEntity;
}
