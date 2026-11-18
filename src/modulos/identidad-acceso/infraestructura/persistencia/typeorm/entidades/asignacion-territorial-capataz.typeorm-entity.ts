import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, VersionColumn, Index } from 'typeorm';

@Entity('asignaciones_territoriales_capataz')
@Index('uq_asignaciones_empresa_cuenta_chacra', ['empresaId', 'cuentaEmpresaId', 'chacraId'], {
    unique: true,
})
@Index('ix_asignaciones_capataz_alcance', ['empresaId', 'cuentaEmpresaId', 'estado', 'chacraId'])
@Index('ix_asignaciones_admin_listado', ['empresaId', 'estado', 'actualizadoEn', 'id'])
export class AsignacionTerritorialCapatazTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'cuenta_empresa_id' })
    cuentaEmpresaId!: string;

    @Column('uuid', { name: 'chacra_id' })
    chacraId!: string;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @VersionColumn({ name: 'version' })
    version!: number;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;
}
