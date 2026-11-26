import { Entity, PrimaryColumn, Column, OneToMany, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { VersionHechoProductivoTypeOrmEntity } from './version-hecho-productivo.typeorm-entity';
import { EventoHechoProductivoTypeOrmEntity } from './evento-hecho-productivo.typeorm-entity';

@Entity('cos_hechos_productivos')
@Index('ix_cos_hechos_productivos_empresa_empleado', ['empresaId', 'empleadoId'])
@Index('ix_cos_hechos_productivos_empresa_origen', ['empresaId', 'origenCosechaProduccionId'])
export class HechoProductivoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'origen_cosecha_produccion_id' })
    origenCosechaProduccionId!: string;

    @Column('uuid', { name: 'empleado_id' })
    empleadoId!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @OneToMany(() => VersionHechoProductivoTypeOrmEntity, (v) => v.hechoProductivo, {
        cascade: true,
        eager: true,
    })
    versiones!: VersionHechoProductivoTypeOrmEntity[];

    @OneToMany(() => EventoHechoProductivoTypeOrmEntity, (e) => e.hechoProductivo, {
        cascade: true,
        eager: true,
    })
    eventos!: EventoHechoProductivoTypeOrmEntity[];
}
