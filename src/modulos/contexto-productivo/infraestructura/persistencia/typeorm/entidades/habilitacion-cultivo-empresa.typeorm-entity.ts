import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('habilitaciones_cultivo_empresa')
@Index('uq_hab_cultivo_empresa', ['empresaId', 'cultivoId'], { unique: true })
export class HabilitacionCultivoEmpresaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'cultivo_id' })
    cultivoId!: string;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;
}
