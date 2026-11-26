import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn, OneToMany, CreateDateColumn } from 'typeorm';
import type { EjecucionLaborTypeOrmEntity } from './ejecucion-labor.typeorm-entity';
import { ParticipacionLaborTypeOrmEntity } from './participacion-labor.typeorm-entity';
import { ConsumoLaborTypeOrmEntity } from './consumo-labor.typeorm-entity';

@Entity('lab_versiones_ejecucion')
@Index('ix_lab_versiones_ejecucion_ejecucion', ['ejecucionLaborId'])
@Index('ix_lab_versiones_ejecucion_empresa', ['empresaId'])
export class VersionEjecucionTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'ejecucion_labor_id' })
    ejecucionLaborId!: string;

    @Column('int', { name: 'numero' })
    numero!: number;

    @Column('uuid', { name: 'version_anterior_id', nullable: true })
    versionAnteriorId!: string | null;

    @Column('varchar', { name: 'estado_version', length: 30 })
    estadoVersion!: string;

    @Column('uuid', { name: 'chacra_id', nullable: true })
    chacraId!: string | null;

    @Column('uuid', { name: 'lote_id', nullable: true })
    loteId!: string | null;

    @Column('uuid', { name: 'implantacion_id', nullable: true })
    implantacionId!: string | null;

    @Column('uuid', { name: 'ciclo_id', nullable: true })
    cicloId!: string | null;

    @Column('varchar', { name: 'ubicacion_operativa', length: 500, nullable: true })
    ubicacionOperativa!: string | null;

    @Column('timestamptz', { name: 'inicio_real' })
    inicioReal!: Date;

    @Column('timestamptz', { name: 'fin_real', nullable: true })
    finReal!: Date | null;

    @Column('numeric', { name: 'superficie_real', precision: 18, scale: 4, nullable: true })
    superficieReal!: string | number | null;

    @Column('uuid', { name: 'unidad_superficie_id', nullable: true })
    unidadSuperficieId!: string | null;

    @Column('numeric', { name: 'cantidad_real', precision: 18, scale: 4, nullable: true })
    cantidadReal!: string | number | null;

    @Column('uuid', { name: 'unidad_cantidad_id', nullable: true })
    unidadCantidadId!: string | null;

    @Column('varchar', { name: 'notas', length: 4000, nullable: true })
    notas!: string | null;

    @Column('uuid', { name: 'cosecha_id', nullable: true })
    cosechaId!: string | null;

    @Column('varchar', { name: 'motivo_cambio', length: 1000, nullable: true })
    motivoCambio!: string | null;

    @Column('timestamptz', { name: 'confirmada_en', nullable: true })
    confirmadaEn!: Date | null;

    @Column('uuid', { name: 'confirmada_por_cuenta_id', nullable: true })
    confirmadaPorCuentaId!: string | null;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @ManyToOne('EjecucionLaborTypeOrmEntity', (e: EjecucionLaborTypeOrmEntity) => e.versiones, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'ejecucion_labor_id' })
    ejecucionLabor?: EjecucionLaborTypeOrmEntity;

    @OneToMany(() => ParticipacionLaborTypeOrmEntity, (p) => p.versionEjecucion, {
        cascade: true,
        eager: true,
    })
    participaciones!: ParticipacionLaborTypeOrmEntity[];

    @OneToMany(() => ConsumoLaborTypeOrmEntity, (c) => c.versionEjecucion, {
        cascade: true,
        eager: true,
    })
    consumos!: ConsumoLaborTypeOrmEntity[];
}
