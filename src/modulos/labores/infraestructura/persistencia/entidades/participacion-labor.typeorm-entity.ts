import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import type { VersionEjecucionTypeOrmEntity } from './version-ejecucion.typeorm-entity';
import { IntervaloParticipacionTypeOrmEntity } from './intervalo-participacion.typeorm-entity';

@Entity('lab_participaciones_labor')
@Index('ix_lab_participaciones_labor_version', ['versionEjecucionId'])
@Index('ix_lab_participaciones_labor_empleado', ['empresaId', 'empleadoId'])
export class ParticipacionLaborTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'version_ejecucion_id' })
    versionEjecucionId!: string;

    @Column('uuid', { name: 'empleado_id' })
    empleadoId!: string;

    @Column('uuid', { name: 'cuadrilla_id', nullable: true })
    cuadrillaId!: string | null;

    @Column('numeric', { name: 'porcentaje_operativo', precision: 5, scale: 2, nullable: true })
    porcentajeOperativo!: string | number | null;

    @Column('numeric', { name: 'cantidad_individual', precision: 18, scale: 4, nullable: true })
    cantidadIndividual!: string | number | null;

    @Column('uuid', { name: 'unidad_medida_id', nullable: true })
    unidadMedidaId!: string | null;

    @ManyToOne('VersionEjecucionTypeOrmEntity', (v: VersionEjecucionTypeOrmEntity) => v.participaciones, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'version_ejecucion_id' })
    versionEjecucion?: VersionEjecucionTypeOrmEntity;

    @OneToMany(() => IntervaloParticipacionTypeOrmEntity, (i) => i.participacion, {
        cascade: true,
        eager: true,
    })
    intervalos!: IntervaloParticipacionTypeOrmEntity[];
}
