import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { EmpleadoTypeOrmEntity } from './empleado.typeorm-entity';

@Entity('periodos_laborales')
@Index('idx_periodos_empleado', ['empleadoId', 'inicio'])
export class PeriodoLaboralTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'empleado_id' })
    empleadoId!: string;

    @Column('date', { name: 'inicio' })
    inicio!: string;

    @Column('date', { name: 'fin', nullable: true })
    fin!: string | null;

    @Column('varchar', { name: 'motivo_fin', length: 1000, nullable: true })
    motivoFin!: string | null;

    @ManyToOne(() => EmpleadoTypeOrmEntity, (emp) => emp.periodosLaborales, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'empleado_id' })
    empleado?: EmpleadoTypeOrmEntity;
}
