import { Entity, PrimaryColumn, Column, OneToMany, OneToOne, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { LineaEntregaTypeOrmEntity } from './linea-entrega.typeorm-entity';
import { RecepcionConciliacionTypeOrmEntity } from './recepcion-conciliacion.typeorm-entity';

@Entity('cos_entregas_cosecha')
@Index('ix_cos_entregas_empresa_fecha', ['empresaId', 'fechaSalida'])
@Index('ix_cos_entregas_empresa_destino', ['empresaId', 'destinoTerceroId'])
export class EntregaCosechaTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column({ name: 'numero_remito', length: 60 })
    numeroRemito!: string;

    @Column('uuid', { name: 'destino_tercero_id' })
    destinoTerceroId!: string;

    @Column('timestamptz', { name: 'fecha_salida' })
    fechaSalida!: Date;

    @Column({ name: 'chofer_nombre', length: 150, nullable: true })
    choferNombre?: string;

    @Column({ name: 'vehiculo_patente', length: 30, nullable: true })
    vehiculoPatente?: string;

    @Column('uuid', { name: 'transportista_tercero_id', nullable: true })
    transportistaTerceroId?: string;

    @Column({ length: 30, default: 'DESPACHADO' })
    estado!: string;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;

    @OneToMany(() => LineaEntregaTypeOrmEntity, (l) => l.entrega, {
        cascade: true,
        eager: true,
    })
    lineas!: LineaEntregaTypeOrmEntity[];

    @OneToOne(() => RecepcionConciliacionTypeOrmEntity, (r) => r.entrega, {
        cascade: true,
        eager: true,
        nullable: true,
    })
    recepcion?: RecepcionConciliacionTypeOrmEntity;
}
