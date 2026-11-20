import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn } from 'typeorm';

@Entity('perfiles_cultivo')
@Index('ix_perfiles_cultivo_alcance', ['cultivoId', 'alcance', 'empresaId', 'loteId'])
export class PerfilCultivoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'cultivo_id' })
    cultivoId!: string;

    @Column('varchar', { name: 'alcance', length: 20 })
    alcance!: string;

    @Column('uuid', { name: 'empresa_id', nullable: true })
    empresaId!: string | null;

    @Column('uuid', { name: 'lote_id', nullable: true })
    loteId!: string | null;

    @Column('varchar', { name: 'nombre', length: 150 })
    nombre!: string;

    @Column('varchar', { name: 'descripcion', length: 1000, nullable: true })
    descripcion!: string | null;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;
}
