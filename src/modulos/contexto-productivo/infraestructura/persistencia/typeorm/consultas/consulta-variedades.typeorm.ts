import { Repository } from 'typeorm';
import { CriteriosPaginacion, ResultadoPaginado } from '../../../../../../comun/aplicacion';
import { PaginadorTypeOrm } from '../../../../../../comun/infraestructura';
import { EstadoVariedad } from '../../../../dominio/enumeraciones';
import { ConsultaVariedades, FiltrosConsultaVariedades } from '../../../../aplicacion/consultas/consulta-variedades.puerto';
import { VariedadDetalleLectura, VariedadResumenLectura } from '../../../../aplicacion/modelos-lectura/variedad.lectura';
import { VariedadTypeOrmEntity } from '../entidades/variedad.typeorm-entity';

export class ConsultaVariedadesTypeOrm implements ConsultaVariedades {
    constructor(private readonly repo: Repository<VariedadTypeOrmEntity>) {}

    public async listar(
        criterios: CriteriosPaginacion,
        filtros?: FiltrosConsultaVariedades,
    ): Promise<ResultadoPaginado<VariedadResumenLectura>> {
        const qb = this.repo.createQueryBuilder('v');

        if (filtros?.cultivoId) {
            qb.andWhere('v.cultivo_id = :cultivoId', { cultivoId: filtros.cultivoId });
        }

        if (filtros?.estado) {
            qb.andWhere('v.estado = :estado', { estado: filtros.estado });
        }

        if (filtros?.terminoBusqueda) {
            qb.andWhere('(v.nombre ILIKE :term OR v.codigo ILIKE :term)', {
                term: `%${filtros.terminoBusqueda}%`,
            });
        }

        const paginado = await PaginadorTypeOrm.paginar<VariedadTypeOrmEntity>(qb, criterios, {
            orden: { 'v.nombre': 'ASC' },
            campoDesempate: 'v.id',
        });

        const items: VariedadResumenLectura[] = paginado.datos.map((entity) => ({
            id: entity.id,
            cultivoId: entity.cultivoId,
            codigo: entity.codigo,
            nombre: entity.nombre,
            estado: entity.estado as EstadoVariedad,
        }));

        return ResultadoPaginado.crear(items, paginado.paginacion.total, criterios);
    }

    public async consultarPorId(id: string): Promise<VariedadDetalleLectura | null> {
        const entity = await this.repo.findOne({ where: { id } });
        if (!entity) {
            return null;
        }

        return {
            id: entity.id,
            cultivoId: entity.cultivoId,
            codigo: entity.codigo,
            nombre: entity.nombre,
            descripcion: entity.descripcion,
            estado: entity.estado as EstadoVariedad,
        };
    }
}
