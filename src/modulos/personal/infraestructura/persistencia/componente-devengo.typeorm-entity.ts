import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { DevengoBrutoTypeOrmEntity } from './devengo-bruto.typeorm-entity';

@Entity('devengo_componentes')
export class ComponenteDevengoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'devengo_id' })
    devengoId!: string;

    @Column('varchar', { length: 30 })
    tipo!: string;

    @Column('varchar', { length: 250 })
    descripcion!: string;

    @Column('decimal', { precision: 12, scale: 2 })
    cantidad!: number;

    @Column('decimal', { name: 'valor_unitario', precision: 12, scale: 2 })
    valorUnitario!: string;

    @Column('decimal', { precision: 12, scale: 2 })
    subtotal!: string;

    @Column('varchar', { length: 3 })
    moneda!: string;

    @Column('varchar', { name: 'origen_modulo', length: 10 })
    origenModulo!: string;

    @Column('varchar', { name: 'origen_tipo_hecho', length: 50 })
    origenTipoHecho!: string;

    @Column('varchar', { name: 'origen_id_hecho', length: 100 })
    origenIdHecho!: string;

    @Column('int', { name: 'origen_version_hecho' })
    origenVersionHecho!: number;

    @ManyToOne(() => DevengoBrutoTypeOrmEntity, (d) => d.componentes, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'devengo_id' })
    devengo!: DevengoBrutoTypeOrmEntity;
}
