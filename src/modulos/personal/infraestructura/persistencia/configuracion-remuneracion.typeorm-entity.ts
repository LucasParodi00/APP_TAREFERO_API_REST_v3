import { Entity, PrimaryColumn, Column, Index } from 'typeorm';

@Entity('configuraciones_remuneracion')
@Index('idx_config_remuneracion_empresa_empleado', ['empresaId', 'empleadoId'], { unique: true })
export class ConfiguracionRemuneracionTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'empleado_id' })
    empleadoId!: string;

    @Column('varchar', { length: 30 })
    modalidad!: string;

    @Column('decimal', { name: 'monto_base', precision: 12, scale: 2, nullable: true })
    montoBase!: string | null;

    @Column('varchar', { length: 3, nullable: true })
    moneda!: string | null;
}
