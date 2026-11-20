import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { CuadrillaTypeOrmEntity } from './cuadrilla.typeorm-entity';

@Entity('membresias_cuadrillas')
@Index('idx_membresias_cuadrillas_empresa_cuadrilla', ['empresaId', 'cuadrillaId'])
@Index('idx_membresias_cuadrillas_empleado_vigente', ['empresaId', 'empleadoId', 'fin'])
export class MembresiaCuadrillaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'cuadrilla_id' })
    cuadrillaId!: string;

    @Column('uuid', { name: 'empleado_id' })
    empleadoId!: string;

    @Column('date', { name: 'inicio' })
    inicio!: string;

    @Column('date', { name: 'fin', nullable: true })
    fin!: string | null;

    @ManyToOne(() => CuadrillaTypeOrmEntity, (c) => c.membresias, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'cuadrilla_id' })
    cuadrilla!: CuadrillaTypeOrmEntity;
}
