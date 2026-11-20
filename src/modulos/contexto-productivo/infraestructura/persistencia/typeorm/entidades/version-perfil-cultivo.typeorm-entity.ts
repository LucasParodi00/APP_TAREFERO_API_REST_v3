import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('versiones_perfil_cultivo')
@Index('uq_versiones_perfil_numero', ['perfilId', 'numero'], { unique: true })
export class VersionPerfilCultivoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'perfil_id' })
    perfilId!: string;

    @Column('int', { name: 'numero' })
    numero!: number;

    @Column('uuid', { name: 'version_padre_id', nullable: true })
    versionPadreId!: string | null;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;
}
