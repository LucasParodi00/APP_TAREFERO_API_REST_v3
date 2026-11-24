import { Repository } from 'typeorm';
import {
    ConsultaImplantaciones,
    FiltrosConsultaImplantaciones,
    ImplantacionLectura,
} from '../../../../aplicacion/puertos/consulta-implantaciones.puerto';
import { ImplantacionTypeOrmEntity } from '../entidades/implantacion.typeorm-entity';

export class ConsultaImplantacionesTypeOrm implements ConsultaImplantaciones {
    constructor(private readonly repo: Repository<ImplantacionTypeOrmEntity>) {}

    public async obtenerPorId(id: string, empresaId: string): Promise<ImplantacionLectura | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
        });

        return entity ? this.mapearLectura(entity) : null;
    }

    public async listar(filtros: FiltrosConsultaImplantaciones): Promise<ImplantacionLectura[]> {
        const query = this.repo.createQueryBuilder('imp').where('imp.empresa_id = :empresaId', {
            empresaId: filtros.empresaId,
        });

        if (filtros.loteId) {
            query.andWhere('imp.lote_id = :loteId', { loteId: filtros.loteId });
        }

        if (filtros.cultivoId) {
            query.andWhere('imp.cultivo_id = :cultivoId', { cultivoId: filtros.cultivoId });
        }

        if (filtros.estado) {
            query.andWhere('imp.estado = :estado', { estado: filtros.estado });
        }

        query.orderBy('imp.creado_en', 'DESC');

        const entities = await query.getMany();
        return entities.map((e) => this.mapearLectura(e));
    }

    public async obtenerSuperficieOcupadaEnLote(loteId: string, empresaId: string): Promise<number> {
        const resultado = await this.repo
            .createQueryBuilder('imp')
            .select('COALESCE(SUM(imp.superficie_hectareas), 0)', 'total')
            .where('imp.lote_id = :loteId', { loteId })
            .andWhere('imp.empresa_id = :empresaId', { empresaId })
            .andWhere('imp.estado = :estado', { estado: 'ACTIVA' })
            .getRawOne<{ total: string }>();

        return resultado ? parseFloat(resultado.total) : 0;
    }

    private mapearLectura(entity: ImplantacionTypeOrmEntity): ImplantacionLectura {
        return {
            id: entity.id,
            empresaId: entity.empresaId,
            loteId: entity.loteId,
            cultivoId: entity.cultivoId,
            variedadId: entity.variedadId,
            superficieHectareas: Number(entity.superficieHectareas),
            sector: entity.sector,
            fechaImplantacion: entity.fechaImplantacion,
            estado: entity.estado,
            fechaFinalizacion: entity.fechaFinalizacion,
            motivoFinalizacion: entity.motivoFinalizacion,
            version: entity.version,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        };
    }
}
