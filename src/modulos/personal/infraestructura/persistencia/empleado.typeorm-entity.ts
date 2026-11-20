import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn, OneToMany } from 'typeorm';
import { PeriodoLaboralTypeOrmEntity } from './periodo-laboral.typeorm-entity';
import { ContactoEmergenciaTypeOrmEntity } from './contacto-emergencia.typeorm-entity';
import { LicenciaEmpleadoTypeOrmEntity } from './licencia-empleado.typeorm-entity';

@Entity('empleados')
@Index('idx_empleados_empresa_documento', ['empresaId', 'tipoDocumento', 'numeroDocumento'], { unique: true })
@Index('idx_empleados_empresa_estado_apellido', ['empresaId', 'estado', 'apellido', 'nombre'])
export class EmpleadoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('varchar', { name: 'tipo_documento', length: 20 })
    tipoDocumento!: string;

    @Column('varchar', { name: 'detalle_tipo_documento', length: 150, nullable: true })
    detalleTipoDocumento!: string | null;

    @Column('varchar', { name: 'numero_documento', length: 50 })
    numeroDocumento!: string;

    @Column('varchar', { name: 'nombre', length: 150 })
    nombre!: string;

    @Column('varchar', { name: 'apellido', length: 150 })
    apellido!: string;

    @Column('varchar', { name: 'telefono_contacto', length: 30 })
    telefonoContacto!: string;

    @Column('date', { name: 'fecha_nacimiento', nullable: true })
    fechaNacimiento!: string | null;

    @Column('varchar', { name: 'domicilio', length: 100, nullable: true })
    domicilio!: string | null;

    @Column('varchar', { name: 'grupo_sanguineo', length: 5, nullable: true })
    grupoSanguineo!: string | null;

    @Column('varchar', { name: 'factor_sanguineo', length: 10, nullable: true })
    factorSanguineo!: string | null;

    @Column('varchar', { name: 'especialidad', length: 100, nullable: true })
    especialidad!: string | null;

    @Column('varchar', { name: 'notas', length: 1000, nullable: true })
    notas!: string | null;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @OneToMany(() => PeriodoLaboralTypeOrmEntity, (periodo) => periodo.empleado, {
        cascade: true,
        eager: true,
    })
    periodosLaborales!: PeriodoLaboralTypeOrmEntity[];

    @OneToMany(() => ContactoEmergenciaTypeOrmEntity, (contacto) => contacto.empleado, {
        cascade: true,
        eager: true,
    })
    contactosEmergencia!: ContactoEmergenciaTypeOrmEntity[];

    @OneToMany(() => LicenciaEmpleadoTypeOrmEntity, (licencia) => licencia.empleado, {
        cascade: true,
        eager: true,
    })
    licencias!: LicenciaEmpleadoTypeOrmEntity[];
}
