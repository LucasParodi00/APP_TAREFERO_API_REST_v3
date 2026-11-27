import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn, OneToMany } from 'typeorm';
import { VersionEjecucionTypeOrmEntity } from './version-ejecucion.typeorm-entity';
import { EventoEjecucionTypeOrmEntity } from './evento-ejecucion.typeorm-entity';
import { EvidenciaLaborTypeOrmEntity } from './evidencia-labor.typeorm-entity';

@Entity('lab_ejecuciones_labor')
@Index('ix_lab_ejecuciones_labor_empresa_campania', ['empresaId', 'campaniaId'])
@Index('ix_lab_ejecuciones_labor_empresa_estado', ['empresaId', 'estado'])
@Index('ix_lab_ejecuciones_labor_empresa_orden', ['empresaId', 'ordenLaborId'])
export class EjecucionLaborTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'campania_id' })
    campaniaId!: string;

    @Column('uuid', { name: 'tipo_labor_id' })
    tipoLaborId!: string;

    @Column('uuid', { name: 'orden_labor_id', nullable: true })
    ordenLaborId!: string | null;

    @Column('varchar', { name: 'estado', length: 30 })
    estado!: string;

    @Column('int', { name: 'version_actual_numero', default: 1 })
    versionActualNumero!: number;

    @Column('uuid', { name: 'creada_por_cuenta_id' })
    creadaPorCuentaId!: string;

    @Column('varchar', { name: 'motivo_cancelacion', length: 1000, nullable: true })
    motivoCancelacion!: string | null;

    @Column('varchar', { name: 'motivo_anulacion', length: 1000, nullable: true })
    motivoAnulacion!: string | null;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @OneToMany(() => VersionEjecucionTypeOrmEntity, (v) => v.ejecucionLabor, {
        cascade: true,
        eager: true,
    })
    versiones!: VersionEjecucionTypeOrmEntity[];

    @OneToMany(() => EventoEjecucionTypeOrmEntity, (e) => e.ejecucionLabor, {
        cascade: true,
        eager: true,
    })
    eventos!: EventoEjecucionTypeOrmEntity[];

    @OneToMany(() => EvidenciaLaborTypeOrmEntity, (ev: EvidenciaLaborTypeOrmEntity) => ev.ejecucionLabor, {
        cascade: true,
        eager: true,
    })
    evidencias!: EvidenciaLaborTypeOrmEntity[];
}
