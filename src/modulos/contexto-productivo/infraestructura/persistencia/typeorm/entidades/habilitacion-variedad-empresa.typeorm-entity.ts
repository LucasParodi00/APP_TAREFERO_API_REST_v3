import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('habilitaciones_variedad_empresa')
@Index('uq_hab_variedad_empresa', ['empresaId', 'variedadId'], { unique: true })
export class HabilitacionVariedadEmpresaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'variedad_id' })
    variedadId!: string;

    @Column('uuid', { name: 'cultivo_id' })
    cultivoId!: string;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;
}
