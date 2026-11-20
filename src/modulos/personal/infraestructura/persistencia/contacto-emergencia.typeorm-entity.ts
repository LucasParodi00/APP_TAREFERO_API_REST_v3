import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { EmpleadoTypeOrmEntity } from './empleado.typeorm-entity';

@Entity('contactos_emergencia')
@Index('idx_contactos_empleado', ['empleadoId'])
export class ContactoEmergenciaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'empleado_id' })
    empleadoId!: string;

    @Column('varchar', { name: 'nombre', length: 150 })
    nombre!: string;

    @Column('varchar', { name: 'vinculo', length: 150 })
    vinculo!: string;

    @Column('varchar', { name: 'telefono', length: 30 })
    telefono!: string;

    @ManyToOne(() => EmpleadoTypeOrmEntity, (emp) => emp.contactosEmergencia, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'empleado_id' })
    empleado?: EmpleadoTypeOrmEntity;
}
