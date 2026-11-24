import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn } from 'typeorm';

@Entity('implantaciones')
@Index('idx_implantaciones_empresa_lote', ['empresaId', 'loteId'])
@Index('idx_implantaciones_estado', ['empresaId', 'estado'])
export class ImplantacionTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'lote_id' })
    loteId!: string;

    @Column('uuid', { name: 'cultivo_id' })
    cultivoId!: string;

    @Column('uuid', { name: 'variedad_id', nullable: true })
    variedadId!: string | null;

    @Column('numeric', { name: 'superficie_hectareas', precision: 10, scale: 4 })
    superficieHectareas!: number;

    @Column('varchar', { name: 'sector', length: 100, nullable: true })
    sector!: string | null;

    @Column('varchar', { name: 'sector_normalizado', length: 100, nullable: true })
    sectorNormalizado!: string | null;

    @Column('varchar', { name: 'fecha_implantacion', length: 10 })
    fechaImplantacion!: string;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @Column('varchar', { name: 'fecha_finalizacion', length: 10, nullable: true })
    fechaFinalizacion!: string | null;

    @Column('text', { name: 'motivo_finalizacion', nullable: true })
    motivoFinalizacion!: string | null;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;
}
