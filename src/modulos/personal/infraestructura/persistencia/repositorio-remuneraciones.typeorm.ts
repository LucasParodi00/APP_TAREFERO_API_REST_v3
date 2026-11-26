import { Repository } from 'typeorm';
import { Dinero, FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { ModalidadRemuneracion, TipoComponenteDevengo } from '../../dominio/enumeraciones';
import { ConfiguracionRemuneracion, TarifaRemuneracion } from '../../dominio/agregados';
import { VigenciaTarifa } from '../../dominio/objetos-valor';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { ConfiguracionRemuneracionTypeOrmEntity } from './configuracion-remuneracion.typeorm-entity';
import { TarifaRemuneracionTypeOrmEntity } from './tarifa-remuneracion.typeorm-entity';

export class RepositorioRemuneracionesTypeOrm implements RepositorioRemuneraciones {
    constructor(
        private readonly repoConfig: Repository<ConfiguracionRemuneracionTypeOrmEntity>,
        private readonly repoTarifa: Repository<TarifaRemuneracionTypeOrmEntity>,
    ) {}

    async guardarConfiguracion(configuracion: ConfiguracionRemuneracion): Promise<void> {
        const entity = new ConfiguracionRemuneracionTypeOrmEntity();
        entity.id = configuracion.id.valor;
        entity.empresaId = configuracion.empresaId.valor;
        entity.empleadoId = configuracion.empleadoId.valor;
        entity.modalidad = configuracion.modalidad;
        entity.montoBase = configuracion.montoBase ? configuracion.montoBase.monto : null;
        entity.moneda = configuracion.montoBase ? configuracion.montoBase.moneda.valor : null;

        await this.repoConfig.save(entity);
    }

    async buscarConfiguracionPorEmpleado(
        empresaId: IdentificadorUuid,
        empleadoId: IdentificadorUuid,
    ): Promise<ConfiguracionRemuneracion | null> {
        const entity = await this.repoConfig.findOne({
            where: { empresaId: empresaId.valor, empleadoId: empleadoId.valor },
        });

        if (!entity) return null;

        const montoBase = entity.montoBase && entity.moneda ? new Dinero(entity.montoBase, entity.moneda) : null;

        return ConfiguracionRemuneracion.reconstituir(
            new IdentificadorUuid(entity.id),
            new IdentificadorUuid(entity.empresaId),
            new IdentificadorUuid(entity.empleadoId),
            entity.modalidad as ModalidadRemuneracion,
            montoBase,
        );
    }

    async guardarTarifa(tarifa: TarifaRemuneracion): Promise<void> {
        const entity = new TarifaRemuneracionTypeOrmEntity();
        entity.id = tarifa.id.valor;
        entity.empresaId = tarifa.empresaId.valor;
        entity.concepto = tarifa.concepto;
        entity.tipoComponente = tarifa.tipoComponente;
        entity.valorUnitario = tarifa.valorUnitario.monto;
        entity.moneda = tarifa.valorUnitario.moneda.valor;
        entity.unidadMedida = tarifa.unidadMedida;
        entity.vigenteDesde = tarifa.vigencia.desde.valor;
        entity.vigenteHasta = tarifa.vigencia.hasta ? tarifa.vigencia.hasta.valor : null;
        entity.activo = tarifa.activo;

        await this.repoTarifa.save(entity);
    }

    async buscarTarifaPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<TarifaRemuneracion | null> {
        const entity = await this.repoTarifa.findOne({
            where: { empresaId: empresaId.valor, id: id.valor },
        });

        if (!entity) return null;
        return this.aDominioTarifa(entity);
    }

    async listarTarifasActivas(empresaId: IdentificadorUuid): Promise<TarifaRemuneracion[]> {
        const entities = await this.repoTarifa.find({
            where: { empresaId: empresaId.valor, activo: true },
        });

        return entities.map((e) => this.aDominioTarifa(e));
    }

    private aDominioTarifa(entity: TarifaRemuneracionTypeOrmEntity): TarifaRemuneracion {
        const valorUnitario = new Dinero(entity.valorUnitario, entity.moneda);
        const desde = new FechaCivil(entity.vigenteDesde);
        const hasta = entity.vigenteHasta ? new FechaCivil(entity.vigenteHasta) : undefined;
        const vigencia = VigenciaTarifa.crear(desde, hasta);

        return TarifaRemuneracion.reconstituir(
            new IdentificadorUuid(entity.id),
            new IdentificadorUuid(entity.empresaId),
            entity.concepto,
            entity.tipoComponente as TipoComponenteDevengo,
            valorUnitario,
            entity.unidadMedida,
            vigencia,
            entity.activo,
        );
    }
}
