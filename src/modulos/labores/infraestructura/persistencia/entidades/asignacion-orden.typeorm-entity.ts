import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import type { OrdenLaborTypeOrmEntity } from './orden-labor.typeorm-entity';

@Entity('lab_asignaciones_orden')
@Index('ix_lab_asignaciones_orden_orden', ['ordenLaborId'])
@Index('ix_lab_asignaciones_orden_empresa', ['empresaId'])
export class AsignacionOrdenTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'orden_labor_id' })
    ordenLaborId!: string;

    @Column('varchar', { name: 'tipo_asignacion', length: 20 })
    tipoAsignacion!: string;

    @Column('uuid', { name: 'empleado_id', nullable: true })
    empleadoId!: string | null;

    @Column('uuid', { name: 'cuadrilla_id', nullable: true })
    cuadrillaId!: string | null;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @ManyToOne('OrdenLaborTypeOrmEntity', (orden: OrdenLaborTypeOrmEntity) => orden.asignaciones, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'orden_labor_id' })
    ordenLabor?: OrdenLaborTypeOrmEntity;
}
