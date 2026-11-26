import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { AsistenciaTypeOrmEntity } from './asistencia.typeorm-entity';

export interface IntervaloSnapshotItem {
    id: string;
    ingreso: string;
    egreso: string;
    duracionMinutos: number;
    duracionHoras: number;
}

@Entity('asistencia_versiones')
export class VersionAsistenciaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'asistencia_id' })
    asistenciaId!: string;

    @Column('int', { name: 'numero_version' })
    numeroVersion!: number;

    @Column('varchar', { length: 30 })
    resultado!: string;

    @Column('varchar', { name: 'motivo_correccion', length: 1000, nullable: true })
    motivoCorreccion!: string | null;

    @Column('varchar', { name: 'modificado_por_cuenta_id', length: 100 })
    modificadoPorCuentaId!: string;

    @Column('timestamptz', { name: 'fecha_hora_utc' })
    fechaHoraUtc!: Date;

    @Column('jsonb', { name: 'intervalos_snapshot', default: () => "'[]'" })
    intervalosSnapshot!: IntervaloSnapshotItem[];

    @ManyToOne(() => AsistenciaTypeOrmEntity, (a) => a.versiones, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'asistencia_id' })
    asistencia!: AsistenciaTypeOrmEntity;
}
