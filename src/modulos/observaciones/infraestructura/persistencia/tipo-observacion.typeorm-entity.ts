import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('observaciones_tipos')
@Index('uq_observaciones_tipos_empresa_nombre', ['empresaId', 'nombre'], { unique: true })
@Index('ix_observaciones_tipos_empresa_estado', ['empresaId', 'estado'])
export class TipoObservacionTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('varchar', { name: 'nombre', length: 100 })
    nombre!: string;

    @Column('varchar', { name: 'descripcion', length: 500, nullable: true })
    descripcion!: string | null;

    @Column('varchar', { name: 'clasificacion', length: 30 })
    clasificacion!: string;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;
}
