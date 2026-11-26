import { Repository } from 'typeorm';
import { ConsultaRemuneracionesPuerto } from '../../aplicacion/puertos/consulta-remuneraciones.puerto';
import { ConfiguracionRemuneracionLectura, TarifaRemuneracionLectura } from '../../aplicacion/modelos-lectura';
import { ConfiguracionRemuneracionTypeOrmEntity } from './configuracion-remuneracion.typeorm-entity';
import { TarifaRemuneracionTypeOrmEntity } from './tarifa-remuneracion.typeorm-entity';

export class ConsultaRemuneracionesTypeOrm implements ConsultaRemuneracionesPuerto {
    constructor(
        private readonly repoConfig: Repository<ConfiguracionRemuneracionTypeOrmEntity>,
        private readonly repoTarifa: Repository<TarifaRemuneracionTypeOrmEntity>,
    ) {}

    async obtenerConfiguracionEmpleado(empresaId: string, empleadoId: string): Promise<ConfiguracionRemuneracionLectura | null> {
        const entity = await this.repoConfig.findOne({
            where: { empresaId, empleadoId },
        });

        if (!entity) return null;

        return {
            id: entity.id,
            empresaId: entity.empresaId,
            empleadoId: entity.empleadoId,
            modalidad: entity.modalidad,
            montoBase: entity.montoBase && entity.moneda ? { monto: entity.montoBase, moneda: entity.moneda } : null,
        };
    }

    async listarTarifas(empresaId: string): Promise<TarifaRemuneracionLectura[]> {
        const entities = await this.repoTarifa.find({
            where: { empresaId },
            order: { concepto: 'ASC' },
        });

        return entities.map((e) => this.aLecturaTarifa(e));
    }

    async obtenerTarifaPorId(empresaId: string, id: string): Promise<TarifaRemuneracionLectura | null> {
        const entity = await this.repoTarifa.findOne({
            where: { empresaId, id },
        });

        if (!entity) return null;
        return this.aLecturaTarifa(entity);
    }

    private aLecturaTarifa(entity: TarifaRemuneracionTypeOrmEntity): TarifaRemuneracionLectura {
        return {
            id: entity.id,
            empresaId: entity.empresaId,
            concepto: entity.concepto,
            tipoComponente: entity.tipoComponente,
            valorUnitario: { monto: entity.valorUnitario, moneda: entity.moneda },
            unidadMedida: entity.unidadMedida,
            vigenteDesde: entity.vigenteDesde,
            vigenteHasta: entity.vigenteHasta ?? undefined,
            activo: entity.activo,
        };
    }
}
