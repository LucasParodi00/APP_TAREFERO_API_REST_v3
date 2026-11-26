import { Entity, PrimaryColumn, Column, Index } from 'typeorm';

@Entity('tarifas_remuneracion')
@Index('idx_tarifas_remuneracion_empresa_activo', ['empresaId', 'activo'])
export class TarifaRemuneracionTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('varchar', { length: 200 })
    concepto!: string;

    @Column('varchar', { name: 'tipo_componente', length: 30 })
    tipoComponente!: string;

    @Column('decimal', { name: 'valor_unitario', precision: 12, scale: 2 })
    valorUnitario!: string;

    @Column('varchar', { length: 3 })
    moneda!: string;

    @Column('varchar', { name: 'unidad_medida', length: 30 })
    unidadMedida!: string;

    @Column('date', { name: 'vigente_desde' })
    vigenteDesde!: string;

    @Column('date', { name: 'vigente_hasta', nullable: true })
    vigenteHasta!: string | null;

    @Column('boolean', { default: true })
    activo!: boolean;
}
