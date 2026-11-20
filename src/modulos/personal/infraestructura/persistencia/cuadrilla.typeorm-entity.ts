import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn, OneToMany } from 'typeorm';
import { PeriodoResponsabilidadCuadrillaTypeOrmEntity } from './periodo-responsabilidad-cuadrilla.typeorm-entity';
import { MembresiaCuadrillaTypeOrmEntity } from './membresia-cuadrilla.typeorm-entity';
import { PeriodoLiderazgoCuadrillaTypeOrmEntity } from './periodo-liderazgo-cuadrilla.typeorm-entity';

@Entity('cuadrillas')
@Index('idx_cuadrillas_empresa_codigo', ['empresaId', 'codigo'], { unique: true })
@Index('idx_cuadrillas_empresa_estado', ['empresaId', 'estado'])
export class CuadrillaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('varchar', { name: 'codigo', length: 10 })
    codigo!: string;

    @Column('varchar', { name: 'nombre', length: 150 })
    nombre!: string;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @Column('uuid', { name: 'creador_empleado_id' })
    creadorEmpleadoId!: string;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @OneToMany(() => PeriodoResponsabilidadCuadrillaTypeOrmEntity, (r) => r.cuadrilla, { cascade: true })
    responsabilidades!: PeriodoResponsabilidadCuadrillaTypeOrmEntity[];

    @OneToMany(() => MembresiaCuadrillaTypeOrmEntity, (m) => m.cuadrilla, { cascade: true })
    membresias!: MembresiaCuadrillaTypeOrmEntity[];

    @OneToMany(() => PeriodoLiderazgoCuadrillaTypeOrmEntity, (l) => l.cuadrilla, { cascade: true })
    liderazgos!: PeriodoLiderazgoCuadrillaTypeOrmEntity[];
}
