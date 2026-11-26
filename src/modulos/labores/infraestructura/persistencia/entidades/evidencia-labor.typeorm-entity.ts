import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import type { OrdenLaborTypeOrmEntity } from './orden-labor.typeorm-entity';
import type { EjecucionLaborTypeOrmEntity } from './ejecucion-labor.typeorm-entity';

@Entity('lab_evidencias_labor')
@Index('ix_lab_evidencias_labor_orden', ['ordenLaborId'])
@Index('ix_lab_evidencias_labor_ejecucion', ['ejecucionLaborId'])
@Index('ix_lab_evidencias_labor_empresa', ['empresaId'])
export class EvidenciaLaborTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'orden_labor_id', nullable: true })
    ordenLaborId!: string | null;

    @Column('uuid', { name: 'ejecucion_labor_id', nullable: true })
    ejecucionLaborId!: string | null;

    @Column('uuid', { name: 'archivo_id' })
    archivoId!: string;

    @Column('varchar', { name: 'tipo', length: 30 })
    tipo!: string;

    @Column('varchar', { name: 'descripcion', length: 1000, nullable: true })
    descripcion!: string | null;

    @CreateDateColumn({ name: 'incorporado_en', type: 'timestamptz' })
    incorporadoEn!: Date;

    @ManyToOne('OrdenLaborTypeOrmEntity', (orden: OrdenLaborTypeOrmEntity) => orden.evidencias, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'orden_labor_id' })
    ordenLabor?: OrdenLaborTypeOrmEntity;

    @ManyToOne('EjecucionLaborTypeOrmEntity', (e: EjecucionLaborTypeOrmEntity) => e.evidencias, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'ejecucion_labor_id' })
    ejecucionLabor?: EjecucionLaborTypeOrmEntity;
}
