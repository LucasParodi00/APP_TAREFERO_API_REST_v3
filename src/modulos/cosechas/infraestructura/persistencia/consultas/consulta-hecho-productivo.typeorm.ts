import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ConsultaHechoProductivoPuerto, FiltrosListarHechos } from '../../../aplicacion/puertos/consulta-hecho-productivo.puerto';
import {
    HechoProductivoDetalleLectura,
    ResultadoPaginadoHechos,
} from '../../../aplicacion/modelos-lectura/hecho-productivo.modelos-lectura';
import { HechoProductivoTypeOrmEntity } from '../entidades/hecho-productivo.typeorm-entity';
import { HechoProductivoTypeOrmMapeador } from '../mapeadores/hecho-productivo.typeorm-mapeador';
import { HechoProductivoMapeador } from '../../../aplicacion/mapeadores/hecho-productivo.mapeador';

@Injectable()
export class ConsultaHechoProductivoTypeOrm implements ConsultaHechoProductivoPuerto {
    private readonly repo: Repository<HechoProductivoTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(HechoProductivoTypeOrmEntity);
    }

    async listarPaginado(filtros: FiltrosListarHechos): Promise<ResultadoPaginadoHechos> {
        const query = this.repo
            .createQueryBuilder('h')
            .leftJoinAndSelect('h.versiones', 'v')
            .where('h.empresa_id = :empresaId', { empresaId: filtros.empresaId });

        if (filtros.empleadoId) {
            query.andWhere('h.empleado_id = :empleadoId', { empleadoId: filtros.empleadoId });
        }

        if (filtros.origenCosechaProduccionId) {
            query.andWhere('h.origen_cosecha_produccion_id = :origenId', {
                origenId: filtros.origenCosechaProduccionId,
            });
        }

        const [entidades, total] = await query
            .orderBy('h.creado_en', 'DESC')
            .skip(filtros.desplazamiento)
            .take(filtros.limite)
            .getManyAndCount();

        const resumenes = entidades
            .map((e) => HechoProductivoTypeOrmMapeador.aDominio(e))
            .filter((h) => {
                if (!filtros.estadoConfirmacion) return true;
                return h.versionVigente.estadoConfirmacion === filtros.estadoConfirmacion;
            })
            .map((h) => HechoProductivoMapeador.aResumenLectura(h));

        return {
            elementos: resumenes,
            total,
            limite: filtros.limite,
            desplazamiento: filtros.desplazamiento,
        };
    }

    async obtenerDetallePorId(id: string, empresaId: string): Promise<HechoProductivoDetalleLectura | null> {
        const entidad = await this.repo.findOne({
            where: { id, empresaId },
            relations: { versiones: true, eventos: true },
        });
        if (!entidad) return null;

        const dominio = HechoProductivoTypeOrmMapeador.aDominio(entidad);
        return HechoProductivoMapeador.aDetalleLectura(dominio);
    }
}
