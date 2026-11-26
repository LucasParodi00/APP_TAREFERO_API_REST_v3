import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { AsistenciaTypeOrmEntity } from './asistencia.typeorm-entity';

@Entity('asistencia_intervalos')
export class IntervaloAsistenciaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'asistencia_id' })
    asistenciaId!: string;

    @Column('varchar', { length: 5 })
    ingreso!: string;

    @Column('varchar', { length: 5 })
    egreso!: string;

    @Column('int', { name: 'duracion_minutos' })
    duracionMinutos!: number;

    @Column('decimal', { name: 'duracion_horas', precision: 5, scale: 2 })
    duracionHoras!: number;

    @ManyToOne(() => AsistenciaTypeOrmEntity, (a) => a.intervalos, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'asistencia_id' })
    asistencia!: AsistenciaTypeOrmEntity;
}
