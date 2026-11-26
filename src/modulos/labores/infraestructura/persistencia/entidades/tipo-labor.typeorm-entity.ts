import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn, OneToMany } from 'typeorm';
import { MagnitudTipoLaborTypeOrmEntity } from './magnitud-tipo-labor.typeorm-entity';

@Entity('lab_tipos_labor')
@Index('uq_lab_tipos_labor_empresa_codigo', ['empresaId', 'codigo'], { unique: true })
@Index('uq_lab_tipos_labor_empresa_nombre', ['empresaId', 'nombre'], { unique: true })
@Index('ix_lab_tipos_labor_empresa_estado', ['empresaId', 'estado'])
export class TipoLaborTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('varchar', { name: 'codigo', length: 50 })
    codigo!: string;

    @Column('varchar', { name: 'nombre', length: 150 })
    nombre!: string;

    @Column('varchar', { name: 'descripcion', length: 1000, nullable: true })
    descripcion!: string | null;

    @Column('jsonb', { name: 'contextos_requeridos', default: () => "'[]'" })
    contextosRequeridos!: string[];

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @OneToMany(() => MagnitudTipoLaborTypeOrmEntity, (m) => m.tipoLabor, {
        cascade: true,
        eager: true,
    })
    magnitudes!: MagnitudTipoLaborTypeOrmEntity[];
}
