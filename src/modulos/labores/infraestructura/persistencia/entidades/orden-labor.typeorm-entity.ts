import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn, OneToMany } from 'typeorm';
import { AsignacionOrdenTypeOrmEntity } from './asignacion-orden.typeorm-entity';
import { EvidenciaLaborTypeOrmEntity } from './evidencia-labor.typeorm-entity';

@Entity('lab_ordenes_labor')
@Index('ix_lab_ordenes_labor_empresa_campania', ['empresaId', 'campaniaId'])
@Index('ix_lab_ordenes_labor_empresa_estado', ['empresaId', 'estado'])
@Index('ix_lab_ordenes_labor_empresa_lote', ['empresaId', 'loteId'])
export class OrdenLaborTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'campania_id' })
    campaniaId!: string;

    @Column('uuid', { name: 'tipo_labor_id' })
    tipoLaborId!: string;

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

    @Column('timestamptz', { name: 'inicio_previsto' })
    inicioPrevisto!: Date;

    @Column('timestamptz', { name: 'fin_previsto', nullable: true })
    finPrevisto!: Date | null;

    @Column('numeric', { name: 'superficie_estimada_hectareas', precision: 18, scale: 4, nullable: true })
    superficieEstimadaHectareas!: string | number | null;

    @Column('numeric', { name: 'cantidad_estimada', precision: 18, scale: 4, nullable: true })
    cantidadEstimada!: string | number | null;

    @Column('uuid', { name: 'unidad_medida_id', nullable: true })
    unidadMedidaId!: string | null;

    @Column('varchar', { name: 'notas', length: 4000, nullable: true })
    notas!: string | null;

    @Column('uuid', { name: 'observacion_origen_id', nullable: true })
    observacionOrigenId!: string | null;

    @Column('varchar', { name: 'prioridad', length: 20, nullable: true })
    prioridad!: string | null;

    @Column('varchar', { name: 'motivo_ajuste_prioridad', length: 500, nullable: true })
    motivoAjustePrioridad!: string | null;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @Column('varchar', { name: 'motivo_cancelacion', length: 1000, nullable: true })
    motivoCancelacion!: string | null;

    @Column('uuid', { name: 'creada_por_cuenta_id' })
    creadaPorCuentaId!: string;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @OneToMany(() => AsignacionOrdenTypeOrmEntity, (a) => a.ordenLabor, {
        cascade: true,
        eager: true,
    })
    asignaciones!: AsignacionOrdenTypeOrmEntity[];

    @OneToMany(() => EvidenciaLaborTypeOrmEntity, (e) => e.ordenLabor, {
        cascade: true,
        eager: true,
    })
    evidencias!: EvidenciaLaborTypeOrmEntity[];
}
