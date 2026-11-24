import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn, OneToMany } from 'typeorm';
import { AlcanceCampanaTypeOrmEntity } from './alcance-campana.typeorm-entity';
import { CicloProductivoTypeOrmEntity } from './ciclo-productivo.typeorm-entity';

@Entity('campanas')
@Index('uq_campana_empresa_nombre', ['empresaId', 'nombreNormalizado'], { unique: true })
export class CampanaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('varchar', { name: 'nombre', length: 150 })
    nombre!: string;

    @Column('varchar', { name: 'nombre_normalizado', length: 150 })
    nombreNormalizado!: string;

    @Column('varchar', { name: 'fecha_inicio', length: 10 })
    fechaInicio!: string;

    @Column('varchar', { name: 'fecha_fin_tentativa', length: 10 })
    fechaFinTentativa!: string;

    @Column('varchar', { name: 'fecha_fin_real', length: 10, nullable: true })
    fechaFinReal!: string | null;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;

    @OneToMany(() => AlcanceCampanaTypeOrmEntity, (alcance) => alcance.campana, {
        cascade: true,
        eager: true,
    })
    alcances!: AlcanceCampanaTypeOrmEntity[];

    @OneToMany(() => CicloProductivoTypeOrmEntity, (ciclo) => ciclo.campana, {
        cascade: true,
        eager: true,
    })
    ciclos!: CicloProductivoTypeOrmEntity[];
}
