import { Entity, PrimaryColumn, Column, Index, CreateDateColumn, UpdateDateColumn, VersionColumn } from 'typeorm';

export interface GeoJsonPoint {
    type: 'Point';
    coordinates: [number, number]; // [longitud, latitud]
}

@Entity('observaciones')
@Index('ix_observaciones_empresa_estado_momento', ['empresaId', 'estado', 'momentoObservado'])
@Index('ix_observaciones_chacra', ['chacraId'])
@Index('ix_observaciones_lote', ['loteId'])
@Index('ix_observaciones_implantacion', ['implantacionId'])
export class ObservacionTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'tipo_observacion_id' })
    tipoObservacionId!: string;

    @Column('text', { name: 'nota' })
    nota!: string;

    @Column('varchar', { name: 'urgencia', length: 20 })
    urgencia!: string;

    @Column('timestamptz', { name: 'momento_observado' })
    momentoObservado!: Date;

    @Column('uuid', { name: 'registrado_por_cuenta_id' })
    registradoPorCuentaId!: string;

    @Column('uuid', { name: 'empleado_observador_id', nullable: true })
    empleadoObservadorId!: string | null;

    @Column('uuid', { name: 'chacra_id', nullable: true })
    chacraId!: string | null;

    @Column('uuid', { name: 'lote_id', nullable: true })
    loteId!: string | null;

    @Column('uuid', { name: 'implantacion_id', nullable: true })
    implantacionId!: string | null;

    @Column('geometry', {
        name: 'punto_geografico',
        spatialFeatureType: 'Point',
        srid: 4326,
        nullable: true,
    })
    puntoGeografico!: GeoJsonPoint | null;

    @Column('varchar', { name: 'ubicacion_descripcion', length: 500, nullable: true })
    ubicacionDescripcion!: string | null;

    @Column('uuid', { name: 'periodo_fenologico_id', nullable: true })
    periodoFenologicoId!: string | null;

    @Column('varchar', { name: 'estado', length: 20 })
    estado!: string;

    @Column('jsonb', { name: 'detalle_sanitario', nullable: true })
    detalleSanitario!: Record<string, unknown> | null;

    @Column('text', { name: 'motivo_resolucion', nullable: true })
    motivoResolucion!: string | null;

    @VersionColumn({ name: 'version', default: 1 })
    version!: number;

    @Column('jsonb', { name: 'historial_versiones', default: () => "'[]'" })
    historialVersiones!: Array<Record<string, unknown>>;

    @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
    creadoEn!: Date;

    @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
    actualizadoEn!: Date;
}
