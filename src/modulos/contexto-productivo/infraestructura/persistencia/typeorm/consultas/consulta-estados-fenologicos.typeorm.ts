import { Repository } from 'typeorm';
import { EstadoFenologicoEntidad } from '../../../../dominio/enumeraciones';
import {
    ConsultaEstadosFenologicos,
    FiltrosConsultaEstadosFenologicos,
} from '../../../../aplicacion/consultas/consulta-estados-fenologicos.puerto';
import { EstadoFenologicoLectura } from '../../../../aplicacion/modelos-lectura/estado-fenologico.lectura';
import { EstadoFenologicoTypeOrmEntity } from '../entidades/estado-fenologico.typeorm-entity';

export class ConsultaEstadosFenologicosTypeOrm implements ConsultaEstadosFenologicos {
    constructor(private readonly repo: Repository<EstadoFenologicoTypeOrmEntity>) {}

    public async listarPorCultivo(filtros: FiltrosConsultaEstadosFenologicos): Promise<EstadoFenologicoLectura[]> {
        const qb = this.repo
            .createQueryBuilder('ef')
            .where('ef.empresa_id = :empresaId', { empresaId: filtros.empresaId })
            .andWhere('ef.cultivo_id = :cultivoId', { cultivoId: filtros.cultivoId });

        if (filtros.estado) {
            qb.andWhere('ef.estado = :estado', { estado: filtros.estado });
        }

        qb.orderBy('ef.orden', 'ASC');

        const entities = await qb.getMany();
        return entities.map((e) => ({
            id: e.id,
            empresaId: e.empresaId,
            cultivoId: e.cultivoId,
            codigo: e.codigo,
            nombre: e.nombre,
            descripcion: e.descripcion,
            orden: e.orden,
            estado: e.estado as EstadoFenologicoEntidad,
        }));
    }

    public async consultarPorId(empresaId: string, id: string): Promise<EstadoFenologicoLectura | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
        });

        if (!entity) {
            return null;
        }

        return {
            id: entity.id,
            empresaId: entity.empresaId,
            cultivoId: entity.cultivoId,
            codigo: entity.codigo,
            nombre: entity.nombre,
            descripcion: entity.descripcion,
            orden: entity.orden,
            estado: entity.estado as EstadoFenologicoEntidad,
        };
    }
}
