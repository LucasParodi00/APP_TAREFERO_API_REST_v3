import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { EmpleadoTypeOrmEntity } from './empleado.typeorm-entity';

@Entity('licencias_empleado')
@Index('idx_licencias_empleado', ['empleadoId'])
export class LicenciaEmpleadoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'empleado_id' })
    empleadoId!: string;

    @Column('varchar', { name: 'tipo', length: 150 })
    tipo!: string;

    @Column('varchar', { name: 'numero', length: 150, nullable: true })
    numero!: string | null;

    @Column('date', { name: 'emitida_en', nullable: true })
    emitidaEn!: string | null;

    @Column('date', { name: 'vence_en', nullable: true })
    venceEn!: string | null;

    @Column('uuid', { name: 'archivo_id', nullable: true })
    archivoId!: string | null;

    @ManyToOne(() => EmpleadoTypeOrmEntity, (emp) => emp.licencias, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'empleado_id' })
    empleado?: EmpleadoTypeOrmEntity;
}
