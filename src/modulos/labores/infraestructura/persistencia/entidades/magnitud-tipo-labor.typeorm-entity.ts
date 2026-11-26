import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import type { TipoLaborTypeOrmEntity } from './tipo-labor.typeorm-entity';

@Entity('lab_magnitudes_tipo_labor')
@Index('ix_lab_magnitudes_tipo_labor_tipo', ['tipoLaborId'])
@Index('ix_lab_magnitudes_tipo_labor_empresa', ['empresaId'])
export class MagnitudTipoLaborTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'tipo_labor_id' })
    tipoLaborId!: string;

    @Column('varchar', { name: 'magnitud', length: 30 })
    magnitud!: string;

    @Column('uuid', { name: 'unidad_id', nullable: true })
    unidadId!: string | null;

    @Column('boolean', { name: 'requerida_para_confirmar', default: false })
    requeridaParaConfirmar!: boolean;

    @Column('boolean', { name: 'permite_atribucion_individual', default: false })
    permiteAtribucionIndividual!: boolean;

    @ManyToOne('TipoLaborTypeOrmEntity', (tipo: TipoLaborTypeOrmEntity) => tipo.magnitudes, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'tipo_labor_id' })
    tipoLabor?: TipoLaborTypeOrmEntity;
}
