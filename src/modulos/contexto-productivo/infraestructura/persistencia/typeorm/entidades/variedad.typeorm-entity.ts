import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn } from 'typeorm';

@Entity('variedades')
@Index('uq_variedades_cultivo_codigo', ['cultivoId', 'codigo'], { unique: true })
@Index('uq_variedades_cultivo_nombre_normalizado', ['cultivoId', 'nombreNormalizado'], { unique: true })
export class VariedadTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'cultivo_id' })
    cultivoId!: string;

    @Column('varchar', { name: 'codigo', length: 50 })
    codigo!: string;

    @Column('varchar', { name: 'nombre', length: 150 })
    nombre!: string;

    @Column('varchar', { name: 'nombre_normalizado', length: 150 })
    nombreNormalizado!: string;

    @Column('varchar', { name: 'descripcion', length: 1000, nullable: true })
    descripcion!: string | null;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;
}
