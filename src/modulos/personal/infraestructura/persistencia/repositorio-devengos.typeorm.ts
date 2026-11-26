import { Repository } from 'typeorm';
import { Dinero, FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoDevengo, TipoComponenteDevengo } from '../../dominio/enumeraciones';
import { DevengoBruto } from '../../dominio/agregados/devengo-bruto';
import { ComponenteDevengo } from '../../dominio/entidades/componente-devengo';
import { OrigenVersionado } from '../../dominio/objetos-valor';
import { RepositorioDevengos } from '../../dominio/repositorios/repositorio-devengos';
import { DevengoBrutoTypeOrmEntity } from './devengo-bruto.typeorm-entity';
import { ComponenteDevengoTypeOrmEntity } from './componente-devengo.typeorm-entity';

export class RepositorioDevengosTypeOrm implements RepositorioDevengos {
    constructor(private readonly repo: Repository<DevengoBrutoTypeOrmEntity>) {}

    async guardar(devengo: DevengoBruto): Promise<void> {
        const entity = new DevengoBrutoTypeOrmEntity();
        entity.id = devengo.id.valor;
        entity.empresaId = devengo.empresaId.valor;
        entity.empleadoId = devengo.empleadoId.valor;
        entity.periodo = devengo.periodo;
        entity.fechaCalculo = devengo.fechaCalculo.valor;
        entity.estado = devengo.estado;
        entity.totalBruto = devengo.totalBruto.monto;
        entity.moneda = devengo.totalBruto.moneda.valor;

        entity.componentes = devengo.componentes.map((c) => {
            const cEntity = new ComponenteDevengoTypeOrmEntity();
            cEntity.id = c.id;
            cEntity.devengoId = devengo.id.valor;
            cEntity.tipo = c.tipo;
            cEntity.descripcion = c.descripcion;
            cEntity.cantidad = c.cantidad;
            cEntity.valorUnitario = c.valorUnitario.monto;
            cEntity.subtotal = c.subtotal.monto;
            cEntity.moneda = c.subtotal.moneda.valor;
            cEntity.origenModulo = c.origen.modulo;
            cEntity.origenTipoHecho = c.origen.tipoHecho;
            cEntity.origenIdHecho = c.origen.idHecho;
            cEntity.origenVersionHecho = c.origen.versionHecho;
            return cEntity;
        });

        await this.repo.save(entity);
    }

    async buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<DevengoBruto | null> {
        const entity = await this.repo.findOne({
            where: { empresaId: empresaId.valor, id: id.valor },
            relations: { componentes: true },
        });

        if (!entity) return null;
        return this.aDominio(entity);
    }

    async buscarPorEmpleadoYPeriodo(
        empresaId: IdentificadorUuid,
        empleadoId: IdentificadorUuid,
        periodo: string,
    ): Promise<DevengoBruto | null> {
        const entity = await this.repo.findOne({
            where: {
                empresaId: empresaId.valor,
                empleadoId: empleadoId.valor,
                periodo,
            },
            relations: { componentes: true },
        });

        if (!entity) return null;
        return this.aDominio(entity);
    }

    async listarPorEmpleado(empresaId: IdentificadorUuid, empleadoId: IdentificadorUuid): Promise<DevengoBruto[]> {
        const entities = await this.repo.find({
            where: { empresaId: empresaId.valor, empleadoId: empleadoId.valor },
            relations: { componentes: true },
            order: { periodo: 'DESC' },
        });

        return entities.map((e) => this.aDominio(e));
    }

    private aDominio(entity: DevengoBrutoTypeOrmEntity): DevengoBruto {
        const componentes = (entity.componentes ?? []).map((c) =>
            ComponenteDevengo.reconstituir({
                id: c.id,
                tipo: c.tipo as TipoComponenteDevengo,
                descripcion: c.descripcion,
                cantidad: Number(c.cantidad),
                valorUnitario: new Dinero(c.valorUnitario, c.moneda),
                subtotal: new Dinero(c.subtotal, c.moneda),
                origen: OrigenVersionado.crear({
                    modulo: c.origenModulo as 'PER' | 'LAB' | 'COS',
                    tipoHecho: c.origenTipoHecho,
                    idHecho: c.origenIdHecho,
                    versionHecho: c.origenVersionHecho,
                }),
            }),
        );

        return DevengoBruto.reconstituir({
            id: new IdentificadorUuid(entity.id),
            empresaId: new IdentificadorUuid(entity.empresaId),
            empleadoId: new IdentificadorUuid(entity.empleadoId),
            periodo: entity.periodo,
            fechaCalculo: new FechaCivil(entity.fechaCalculo),
            estado: entity.estado as EstadoDevengo,
            totalBruto: new Dinero(entity.totalBruto, entity.moneda),
            componentes,
        });
    }
}
