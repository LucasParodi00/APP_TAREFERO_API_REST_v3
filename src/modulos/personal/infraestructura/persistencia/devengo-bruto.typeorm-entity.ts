import { Entity, PrimaryColumn, Column, Index, OneToMany } from 'typeorm';
import { ComponenteDevengoTypeOrmEntity } from './componente-devengo.typeorm-entity';

@Entity('devengos_brutos')
@Index('idx_devengos_brutos_empresa_empleado_periodo', ['empresaId', 'empleadoId', 'periodo'])
export class DevengoBrutoTypeOrmEntity {
    @PrimaryColumn('uuid')
    id!: string;

    @Column('uuid', { name: 'empresa_id' })
    empresaId!: string;

    @Column('uuid', { name: 'empleado_id' })
    empleadoId!: string;

    @Column('varchar', { length: 7 })
    periodo!: string;

    @Column('date', { name: 'fecha_calculo' })
    fechaCalculo!: string;

    @Column('varchar', { length: 20 })
    estado!: string;

    @Column('decimal', { name: 'total_bruto', precision: 14, scale: 2 })
    totalBruto!: string;

    @Column('varchar', { length: 3 })
    moneda!: string;

    @OneToMany(() => ComponenteDevengoTypeOrmEntity, (c) => c.devengo, { cascade: true })
    componentes!: ComponenteDevengoTypeOrmEntity[];
}
