import { Entity, PrimaryColumn, Column, Index } from 'typeorm';

@Entity('campos_perfil')
@Index('uq_campos_perfil_version_codigo', ['versionPerfilId', 'codigo'], { unique: true })
export class CampoPerfilTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'version_perfil_id' })
    versionPerfilId!: string;

    @Column('varchar', { name: 'codigo', length: 100 })
    codigo!: string;

    @Column('varchar', { name: 'nombre', length: 150 })
    nombre!: string;

    @Column('varchar', { name: 'descripcion', length: 1000, nullable: true })
    descripcion!: string | null;

    @Column('varchar', { name: 'destino', length: 20 })
    destino!: string;

    @Column('varchar', { name: 'tipo', length: 20 })
    tipo!: string;

    @Column('boolean', { name: 'obligatorio' })
    obligatorio!: boolean;

    @Column('uuid', { name: 'unidad_id', nullable: true })
    unidadId!: string | null;

    @Column('jsonb', { name: 'validaciones', nullable: true })
    validaciones!: Record<string, unknown> | null;

    @Column('int', { name: 'orden' })
    orden!: number;

    @Column('boolean', { name: 'activo', default: true })
    activo!: boolean;
}
