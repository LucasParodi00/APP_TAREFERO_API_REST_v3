import { Repository, FindOptionsWhere } from 'typeorm';
import {
    ConsultaAsignacionesTerritoriales,
    AsignacionTerritorialLectura,
    FiltrosListarAsignacionesTerritoriales,
    ResultadoListadoAsignacionesTerritoriales,
} from '../../../../aplicacion/puertos/consulta-asignaciones-territoriales.puerto';
import { EstadoAsignacionTerritorial } from '../../../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { AsignacionTerritorialCapatazTypeOrmEntity } from '../entidades/asignacion-territorial-capataz.typeorm-entity';

export class ConsultaAsignacionesTerritorialesTypeOrm implements ConsultaAsignacionesTerritoriales {
    constructor(private readonly repository: Repository<AsignacionTerritorialCapatazTypeOrmEntity>) {}

    async consultarPorId(
        empresaId: string,
        asignacionId: string,
        cuentaEmpresaIdFiltro?: string,
    ): Promise<AsignacionTerritorialLectura | null> {
        const where: FindOptionsWhere<AsignacionTerritorialCapatazTypeOrmEntity> = {
            id: asignacionId,
            empresaId,
        };

        if (cuentaEmpresaIdFiltro) {
            where.cuentaEmpresaId = cuentaEmpresaIdFiltro;
        }

        const entidad = await this.repository.findOne({ where });
        if (!entidad) {
            return null;
        }

        return this.aLectura(entidad);
    }

    async listar(
        empresaId: string,
        filtros: FiltrosListarAsignacionesTerritoriales,
    ): Promise<ResultadoListadoAsignacionesTerritoriales> {
        const where: FindOptionsWhere<AsignacionTerritorialCapatazTypeOrmEntity> = {
            empresaId,
        };

        if (filtros.cuentaEmpresaId) {
            where.cuentaEmpresaId = filtros.cuentaEmpresaId;
        }
        if (filtros.chacraId) {
            where.chacraId = filtros.chacraId;
        }
        if (filtros.estado) {
            where.estado = filtros.estado;
        }

        const campoOrden = filtros.ordenarPor ?? 'actualizadoEn';
        const direccion = filtros.direccionOrden ?? 'DESC';

        const [entidades, total] = await this.repository.findAndCount({
            where,
            order: {
                [campoOrden]: direccion,
                id: 'ASC',
            },
            skip: filtros.desplazamiento,
            take: filtros.limite,
        });

        return {
            datos: entidades.map((e) => this.aLectura(e)),
            paginacion: {
                limite: filtros.limite,
                desplazamiento: filtros.desplazamiento,
                total,
            },
        };
    }

    async resolverChacrasActivas(empresaId: string, cuentaEmpresaId: string): Promise<string[]> {
        const entidades = await this.repository.find({
            select: { chacraId: true },
            where: {
                empresaId,
                cuentaEmpresaId,
                estado: EstadoAsignacionTerritorial.ACTIVA,
            },
            order: { chacraId: 'ASC' },
        });

        return entidades.map((e) => e.chacraId);
    }

    private aLectura(entidad: AsignacionTerritorialCapatazTypeOrmEntity): AsignacionTerritorialLectura {
        return {
            id: entidad.id,
            empresaId: entidad.empresaId,
            cuentaEmpresaId: entidad.cuentaEmpresaId,
            chacraId: entidad.chacraId,
            estado: entidad.estado as EstadoAsignacionTerritorial,
            version: entidad.version,
            creadoEn: entidad.creadoEn,
            actualizadoEn: entidad.actualizadoEn,
        };
    }
}
