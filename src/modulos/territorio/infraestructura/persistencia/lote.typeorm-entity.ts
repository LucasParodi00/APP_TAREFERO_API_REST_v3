import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn } from 'typeorm';

@Entity('lotes')
@Index('uq_lotes_chacra_codigo_normalizado', ['chacraId', 'codigoNormalizado'], { unique: true })
@Index('ix_lotes_empresa_estado', ['empresaId', 'estado'])
@Index('ix_lotes_chacra', ['chacraId'])
export class LoteTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'chacra_id' })
    chacraId!: string;

    @Column('varchar', { name: 'codigo', length: 30 })
    codigo!: string;

    @Column('varchar', { name: 'codigo_normalizado', length: 30 })
    codigoNormalizado!: string;

    @Column('varchar', { name: 'nombre', length: 150 })
    nombre!: string;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @Column('varchar', { name: 'tipo_suelo', length: 30, nullable: true })
    tipoSuelo!: string | null;

    @Column('varchar', { name: 'sistema_riego', length: 30, nullable: true })
    sistemaRiego!: string | null;

    @Column('varchar', { name: 'notas', length: 500, nullable: true })
    notas!: string | null;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @Column('varchar', { name: 'creado_por', length: 120 })
    creadoPor!: string;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @Column('varchar', { name: 'actualizado_por', length: 120 })
    actualizadoPor!: string;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;
}
