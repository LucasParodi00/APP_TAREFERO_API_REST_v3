import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('estados_fenologicos')
@Index('uq_estados_fenologicos_empresa_cultivo_codigo', ['empresaId', 'cultivoId', 'codigo'], { unique: true })
@Index('uq_estados_fenologicos_empresa_cultivo_orden', ['empresaId', 'cultivoId', 'orden'], { unique: true })
export class EstadoFenologicoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'cultivo_id' })
    cultivoId!: string;

    @Column('varchar', { name: 'codigo', length: 50 })
    codigo!: string;

    @Column('varchar', { name: 'nombre', length: 150 })
    nombre!: string;

    @Column('varchar', { name: 'descripcion', length: 1000, nullable: true })
    descripcion!: string | null;

    @Column('int', { name: 'orden' })
    orden!: number;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;
}
