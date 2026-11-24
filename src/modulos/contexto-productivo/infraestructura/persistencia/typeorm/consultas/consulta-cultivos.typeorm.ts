import { Repository } from 'typeorm';
import { CriteriosPaginacion, ResultadoPaginado } from '../../../../../../comun/aplicacion';
import { PaginadorTypeOrm } from '../../../../../../comun/infraestructura';
import { EstadoCultivo } from '../../../../dominio/enumeraciones';
import { ConsultaCultivos, FiltrosConsultaCultivos } from '../../../../aplicacion/consultas/consulta-cultivos.puerto';
import { CultivoDetalleLectura, CultivoResumenLectura } from '../../../../aplicacion/modelos-lectura/cultivo.lectura';
import { CultivoTypeOrmEntity } from '../entidades/cultivo.typeorm-entity';

export class ConsultaCultivosTypeOrm implements ConsultaCultivos {
    constructor(private readonly repo: Repository<CultivoTypeOrmEntity>) {}

    public async listar(
        criterios: CriteriosPaginacion,
        filtros?: FiltrosConsultaCultivos,
    ): Promise<ResultadoPaginado<CultivoResumenLectura>> {
        const qb = this.repo.createQueryBuilder('c');

        if (filtros?.estado) {
            qb.andWhere('c.estado = :estado', { estado: filtros.estado });
        }

        if (filtros?.terminoBusqueda) {
            qb.andWhere('(c.nombre ILIKE :term OR c.codigo ILIKE :term)', {
                term: `%${filtros.terminoBusqueda}%`,
            });
        }

        const paginado = await PaginadorTypeOrm.paginar<CultivoTypeOrmEntity>(qb, criterios, {
            orden: { 'c.nombre': 'ASC' },
            campoDesempate: 'c.id',
        });

        const items: CultivoResumenLectura[] = paginado.datos.map((entity) => ({
            id: entity.id,
            codigo: entity.codigo,
            nombre: entity.nombre,
            estado: entity.estado as EstadoCultivo,
        }));

        return ResultadoPaginado.crear(items, paginado.paginacion.total, criterios);
    }

    public async consultarPorId(id: string): Promise<CultivoDetalleLectura | null> {
        const entity = await this.repo.findOne({ where: { id } });
        if (!entity) {
            return null;
        }

        const totalVariedades = await this.repo.manager
            .createQueryBuilder()
            .select('COUNT(1)', 'cnt')
            .from('variedades', 'v')
            .where('v.cultivo_id = :id', { id })
            .getRawOne<{ cnt: string }>();

        return {
            id: entity.id,
            codigo: entity.codigo,
            nombre: entity.nombre,
            descripcion: entity.descripcion,
            estado: entity.estado as EstadoCultivo,
            totalVariedades: totalVariedades ? parseInt(totalVariedades.cnt, 10) : 0,
        };
    }
}
