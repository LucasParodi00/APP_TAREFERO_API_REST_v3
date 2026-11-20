import { Entity, PrimaryColumn, Column, Index, CreateDateColumn } from 'typeorm';

@Entity('observaciones_evidencias')
@Index('ix_observaciones_evidencias_obs', ['observacionId'])
@Index('ix_observaciones_evidencias_empresa', ['empresaId'])
export class EvidenciaObservacionTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'observacion_id' })
    observacionId!: string;

    @Column('uuid', { name: 'archivo_id' })
    archivoId!: string;

    @Column('varchar', { name: 'descripcion', length: 300, nullable: true })
    descripcion!: string | null;

    @Column('uuid', { name: 'vinculado_por_cuenta_id' })
    vinculadoPorCuentaId!: string;

    @CreateDateColumn({ name: 'vinculado_en', type: 'timestamptz' })
    vinculadoEn!: Date;
}
