import { Entity, PrimaryColumn, Column, Index, OneToMany } from 'typeorm';
import { IntervaloAsistenciaTypeOrmEntity } from './intervalo-asistencia.typeorm-entity';
import { VersionAsistenciaTypeOrmEntity } from './version-asistencia.typeorm-entity';

@Entity('asistencias')
@Index('idx_asistencias_empresa_empleado_fecha', ['empresaId', 'empleadoId', 'fecha'], { unique: true })
export class AsistenciaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'empleado_id' })
    empleadoId!: string;

    @Column('date')
    fecha!: string;

    @Column('varchar', { length: 20 })
    estado!: string;

    @Column('varchar', { length: 30 })
    resultado!: string;

    @Column('decimal', { name: 'horas_totales', precision: 5, scale: 2, default: 0 })
    horasTotales!: number;

    @Column('int', { name: 'minutos_totales', default: 0 })
    minutosTotales!: number;

    @OneToMany(() => IntervaloAsistenciaTypeOrmEntity, (i) => i.asistencia, { cascade: true })
    intervalos!: IntervaloAsistenciaTypeOrmEntity[];

    @OneToMany(() => VersionAsistenciaTypeOrmEntity, (v) => v.asistencia, { cascade: true })
    versiones!: VersionAsistenciaTypeOrmEntity[];
}
