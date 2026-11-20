import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { CuadrillaTypeOrmEntity } from './cuadrilla.typeorm-entity';

@Entity('periodos_liderazgo_cuadrillas')
@Index('idx_liderazgo_cuadrillas_empresa_cuadrilla', ['empresaId', 'cuadrillaId'])
@Index('idx_liderazgo_cuadrillas_vigente', ['empresaId', 'cuadrillaId', 'fin'])
export class PeriodoLiderazgoCuadrillaTypeOrmEntity {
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

    @ManyToOne(() => CuadrillaTypeOrmEntity, (c) => c.liderazgos, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'cuadrilla_id' })
    cuadrilla!: CuadrillaTypeOrmEntity;
}
