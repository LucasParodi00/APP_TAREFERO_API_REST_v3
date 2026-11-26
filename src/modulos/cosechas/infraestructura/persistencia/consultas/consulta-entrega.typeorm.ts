import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ConsultaEntregaPuerto, FiltrosListarEntregas } from '../../../aplicacion/puertos/consulta-entrega.puerto';
import {
    EntregaDetalleLectura,
    EntregaResumenLectura,
    ResultadoPaginadoEntregas,
} from '../../../aplicacion/modelos-lectura/entrega.modelos-lectura';
import { EstadoEntrega } from '../../../dominio/enumeraciones/estado-entrega.enum';
import { EntregaCosechaTypeOrmEntity } from '../entidades/entrega-cosecha.typeorm-entity';

@Injectable()
export class ConsultaEntregaTypeOrm implements ConsultaEntregaPuerto {
    private readonly entregaRepo: Repository<EntregaCosechaTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.entregaRepo = this.dataSource.getRepository(EntregaCosechaTypeOrmEntity);
    }

    async listarPaginado(filtros: FiltrosListarEntregas): Promise<ResultadoPaginadoEntregas> {
        const qb = this.entregaRepo
            .createQueryBuilder('e')
            .leftJoinAndSelect('e.lineas', 'l')
            .where('e.empresa_id = :empresaId', { empresaId: filtros.empresaId });

        if (filtros.destinoTerceroId) {
            qb.andWhere('e.destino_tercero_id = :destinoTerceroId', {
                destinoTerceroId: filtros.destinoTerceroId,
            });
        }

        if (filtros.estado) {
            qb.andWhere('e.estado = :estado', { estado: filtros.estado });
        }

        qb.orderBy('e.fecha_salida', 'DESC').skip(filtros.desplazamiento).take(filtros.limite);

        const [entidades, total] = await qb.getManyAndCount();

        const elementos: EntregaResumenLectura[] = entidades.map((e) => {
            const lineas = e.lineas || [];
            const totalDespachado = lineas.reduce((acc, l) => acc + Number(l.cantidadDespachada || 0), 0);
            return {
                id: e.id,
                empresaId: e.empresaId,
                numeroRemito: e.numeroRemito,
                destinoTerceroId: e.destinoTerceroId,
                fechaSalida: e.fechaSalida,
                estado: e.estado as EstadoEntrega,
                totalDespachado,
                cantidadLineas: lineas.length,
            };
        });

        return {
            elementos,
            total,
            limite: filtros.limite,
            desplazamiento: filtros.desplazamiento,
        };
    }

    async obtenerDetallePorId(id: string, empresaId: string): Promise<EntregaDetalleLectura | null> {
        const entidad = await this.entregaRepo.findOne({
            where: { id, empresaId },
            relations: { lineas: true, recepcion: true },
        });

        if (!entidad) return null;

        const lineas = (entidad.lineas || []).map((l) => ({
            id: l.id,
            entregaId: l.entregaId,
            lineaCosechaId: l.lineaCosechaId,
            cosechaId: l.cosechaId,
            productoId: l.productoId,
            partida: l.partida,
            cantidadDespachada: Number(l.cantidadDespachada),
            unidadId: l.unidadId,
            unidadCodigo: l.unidadCodigo,
            unidadSimbolo: l.unidadSimbolo,
        }));

        const totalDespachado = lineas.reduce((acc, l) => acc + l.cantidadDespachada, 0);

        return {
            id: entidad.id,
            empresaId: entidad.empresaId,
            numeroRemito: entidad.numeroRemito,
            destinoTerceroId: entidad.destinoTerceroId,
            fechaSalida: entidad.fechaSalida,
            choferNombre: entidad.choferNombre,
            vehiculoPatente: entidad.vehiculoPatente,
            transportistaTerceroId: entidad.transportistaTerceroId,
            estado: entidad.estado as EstadoEntrega,
            totalDespachado,
            lineas,
            recepcion: entidad.recepcion
                ? {
                      id: entidad.recepcion.id,
                      entregaId: entidad.recepcion.entregaId,
                      fechaRecepcion: entidad.recepcion.fechaRecepcion,
                      cantidadAceptada: Number(entidad.recepcion.cantidadAceptada),
                      cantidadDiferencia: Number(entidad.recepcion.cantidadDiferencia),
                      motivoDiferencia: entidad.recepcion.motivoDiferencia,
                      ticketDestinoArchivoId: entidad.recepcion.ticketDestinoArchivoId,
                  }
                : undefined,
        };
    }
}
