import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { CuadrillaTypeOrmEntity } from './cuadrilla.typeorm-entity';

@Entity('periodos_responsabilidad_cuadrillas')
@Index('idx_resp_cuadrillas_empresa_cuadrilla', ['empresaId', 'cuadrillaId'])
@Index('idx_resp_cuadrillas_capataz_vigente', ['empresaId', 'capatazEmpleadoId', 'fin'])
export class PeriodoResponsabilidadCuadrillaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'cuadrilla_id' })
    cuadrillaId!: string;

    @Column('uuid', { name: 'capataz_empleado_id' })
    capatazEmpleadoId!: string;

    @Column('timestamptz', { name: 'inicio' })
    inicio!: Date;

    @Column('timestamptz', { name: 'fin', nullable: true })
    fin!: Date | null;

    @Column('uuid', { name: 'asignada_por_cuenta_id' })
    asignadaPorCuentaId!: string;

    @ManyToOne(() => CuadrillaTypeOrmEntity, (c) => c.responsabilidades, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'cuadrilla_id' })
    cuadrilla!: CuadrillaTypeOrmEntity;
}
