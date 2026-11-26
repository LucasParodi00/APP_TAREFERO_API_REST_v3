import { Repository } from 'typeorm';
import { ConsultaDevengosPuerto } from '../../aplicacion/puertos/consulta-devengos.puerto';
import { DevengoBrutoLectura } from '../../aplicacion/modelos-lectura';
import { DevengoBrutoTypeOrmEntity } from './devengo-bruto.typeorm-entity';

export class ConsultaDevengosTypeOrm implements ConsultaDevengosPuerto {
    constructor(private readonly repo: Repository<DevengoBrutoTypeOrmEntity>) {}

    async listarPorEmpleado(empresaId: string, empleadoId: string): Promise<DevengoBrutoLectura[]> {
        const entities = await this.repo.find({
            where: { empresaId, empleadoId },
            relations: { componentes: true },
            order: { periodo: 'DESC' },
        });

        return entities.map((e) => this.aLectura(e));
    }

    async obtenerPorId(empresaId: string, id: string): Promise<DevengoBrutoLectura | null> {
        const entity = await this.repo.findOne({
            where: { empresaId, id },
            relations: { componentes: true },
        });

        if (!entity) return null;
        return this.aLectura(entity);
    }

    async obtenerPorEmpleadoYPeriodo(
        empresaId: string,
        empleadoId: string,
        periodo: string,
    ): Promise<DevengoBrutoLectura | null> {
        const entity = await this.repo.findOne({
            where: { empresaId, empleadoId, periodo },
            relations: { componentes: true },
        });

        if (!entity) return null;
        return this.aLectura(entity);
    }

    private aLectura(entity: DevengoBrutoTypeOrmEntity): DevengoBrutoLectura {
        return {
            id: entity.id,
            empresaId: entity.empresaId,
            empleadoId: entity.empleadoId,
            periodo: entity.periodo,
            fechaCalculo: entity.fechaCalculo,
            estado: entity.estado,
            totalBruto: { monto: entity.totalBruto, moneda: entity.moneda },
            componentes: (entity.componentes ?? []).map((c) => ({
                id: c.id,
                tipo: c.tipo,
                descripcion: c.descripcion,
                cantidad: Number(c.cantidad),
                valorUnitario: { monto: c.valorUnitario, moneda: c.moneda },
                subtotal: { monto: c.subtotal, moneda: c.moneda },
                origen: {
                    modulo: c.origenModulo,
                    tipoHecho: c.origenTipoHecho,
                    idHecho: c.origenIdHecho,
                    versionHecho: c.origenVersionHecho,
                },
            })),
        };
    }
}
