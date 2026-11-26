import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ConsultaCosechaPuerto, FiltrosListarCosechas } from '../../../aplicacion/puertos/consulta-cosecha.puerto';
import {
    CosechaDetalleLectura,
    PesajeCosechaLectura,
    ResultadoPaginadoCosechas,
} from '../../../aplicacion/modelos-lectura/cosecha.modelos-lectura';
import { EstadoCosecha } from '../../../dominio/enumeraciones/estado-cosecha.enum';
import { MomentoPesaje } from '../../../dominio/enumeraciones/momento-pesaje.enum';
import { CosechaTypeOrmEntity } from '../entidades/cosecha.typeorm-entity';
import { PesajeCosechaTypeOrmEntity } from '../entidades/pesaje-cosecha.typeorm-entity';

@Injectable()
export class ConsultaCosechaTypeOrm implements ConsultaCosechaPuerto {
    private readonly cosechaRepo: Repository<CosechaTypeOrmEntity>;
    private readonly pesajeRepo: Repository<PesajeCosechaTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.cosechaRepo = this.dataSource.getRepository(CosechaTypeOrmEntity);
        this.pesajeRepo = this.dataSource.getRepository(PesajeCosechaTypeOrmEntity);
    }

    async listarPaginado(filtros: FiltrosListarCosechas): Promise<ResultadoPaginadoCosechas> {
        const qb = this.cosechaRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.lineas', 'l')
            .where('c.empresa_id = :empresaId', { empresaId: filtros.empresaId });

        if (filtros.chacraId) {
            qb.andWhere('c.chacra_id = :chacraId', { chacraId: filtros.chacraId });
        }
        if (filtros.loteId) {
            qb.andWhere('c.lote_id = :loteId', { loteId: filtros.loteId });
        }
        if (filtros.implantacionId) {
            qb.andWhere('c.implantacion_id = :implantacionId', { implantacionId: filtros.implantacionId });
        }
        if (filtros.cicloProductivoId) {
            qb.andWhere('c.ciclo_productivo_id = :cicloId', { cicloId: filtros.cicloProductivoId });
        }
        if (filtros.estado) {
            qb.andWhere('c.estado = :estado', { estado: filtros.estado });
        }

        qb.orderBy('c.fecha', 'DESC').skip(filtros.desplazamiento).take(filtros.limite);

        const [entidades, total] = await qb.getManyAndCount();

        const elementos = entidades.map((c) => {
            const lineas = c.lineas || [];
            const cantidadTotalLineas = lineas.reduce((acc, l) => acc + Number(l.cantidadTotal), 0);
            const cantidadDisponibleTotal = lineas.reduce(
                (acc, l) =>
                    acc + (Number(l.cantidadTotal) - Number(l.cantidadAlmacenada || 0) - Number(l.cantidadDespachada || 0)),
                0,
            );

            return {
                id: c.id,
                empresaId: c.empresaId,
                fecha: c.fecha,
                responsableId: c.responsableId,
                chacraId: c.chacraId,
                loteId: c.loteId,
                implantacionId: c.implantacionId,
                cicloProductivoId: c.cicloProductivoId,
                estado: c.estado as EstadoCosecha,
                cantidadTotalLineas: Math.round(cantidadTotalLineas * 10000) / 10000,
                cantidadDisponibleTotal: Math.round(cantidadDisponibleTotal * 10000) / 10000,
            };
        });

        return {
            elementos,
            total,
            limite: filtros.limite,
            desplazamiento: filtros.desplazamiento,
        };
    }

    async obtenerDetallePorId(id: string, empresaId: string): Promise<CosechaDetalleLectura | null> {
        const c = await this.cosechaRepo.findOne({
            where: { id, empresaId },
            relations: { lineas: true, pesajes: true },
        });

        if (!c) return null;

        return {
            id: c.id,
            empresaId: c.empresaId,
            fecha: c.fecha,
            responsableId: c.responsableId,
            chacraId: c.chacraId,
            loteId: c.loteId,
            implantacionId: c.implantacionId,
            cicloProductivoId: c.cicloProductivoId,
            laborId: c.laborId,
            estado: c.estado as EstadoCosecha,
            observaciones: c.observaciones,
            lineas: (c.lineas || []).map((l) => ({
                id: l.id,
                cosechaId: l.cosechaId,
                productoId: l.productoId,
                partida: l.partida,
                clasificacion: l.clasificacion,
                cantidadTotal: Number(l.cantidadTotal),
                cantidadAlmacenada: Number(l.cantidadAlmacenada || 0),
                cantidadDespachada: Number(l.cantidadDespachada || 0),
                cantidadDisponible:
                    Math.round(
                        (Number(l.cantidadTotal) - Number(l.cantidadAlmacenada || 0) - Number(l.cantidadDespachada || 0)) * 10000,
                    ) / 10000,
                unidadId: l.unidadId,
                unidadCodigo: l.unidadCodigo,
                unidadSimbolo: l.unidadSimbolo,
            })),
            pesajes: (c.pesajes || []).map((p) => ({
                id: p.id,
                cosechaId: p.cosechaId,
                empresaId: p.empresaId,
                fecha: p.fecha,
                pesoBruto: Number(p.pesoBruto),
                pesoTara: Number(p.pesoTara),
                pesoNeto: Number(p.pesoNeto),
                balanza: p.balanza,
                momento: p.momento as MomentoPesaje,
                ticketArchivoId: p.ticketArchivoId,
                observaciones: p.observaciones,
            })),
        };
    }

    async listarPesajes(cosechaId: string, empresaId: string): Promise<PesajeCosechaLectura[]> {
        const pesajes = await this.pesajeRepo.find({
            where: { cosechaId, empresaId },
            order: { fecha: 'ASC' },
        });

        return pesajes.map((p) => ({
            id: p.id,
            cosechaId: p.cosechaId,
            empresaId: p.empresaId,
            fecha: p.fecha,
            pesoBruto: Number(p.pesoBruto),
            pesoTara: Number(p.pesoTara),
            pesoNeto: Number(p.pesoNeto),
            balanza: p.balanza,
            momento: p.momento as MomentoPesaje,
            ticketArchivoId: p.ticketArchivoId,
            observaciones: p.observaciones,
        }));
    }
}
