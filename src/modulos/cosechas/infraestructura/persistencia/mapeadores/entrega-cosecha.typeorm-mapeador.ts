import { EntregaCosecha } from '../../../dominio/agregados/entrega-cosecha';
import { LineaEntrega } from '../../../dominio/entidades/linea-entrega';
import { RecepcionConciliacion } from '../../../dominio/entidades/recepcion-conciliacion';
import { EstadoEntrega } from '../../../dominio/enumeraciones/estado-entrega.enum';
import { RemitoTraslado } from '../../../dominio/objetos-valor/remito-traslado.vo';
import { TrazabilidadTransporte } from '../../../dominio/objetos-valor/trazabilidad-transporte.vo';
import { PartidaCosecha } from '../../../dominio/objetos-valor/partida-cosecha.vo';
import { UnidadMedidaSnapshot } from '../../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { ConciliacionMerma } from '../../../dominio/objetos-valor/conciliacion-merma.vo';
import { EntregaCosechaTypeOrmEntity } from '../entidades/entrega-cosecha.typeorm-entity';
import { LineaEntregaTypeOrmEntity } from '../entidades/linea-entrega.typeorm-entity';
import { RecepcionConciliacionTypeOrmEntity } from '../entidades/recepcion-conciliacion.typeorm-entity';

export class EntregaCosechaTypeOrmMapeador {
    public static aDominio(orm: EntregaCosechaTypeOrmEntity): EntregaCosecha {
        const lineas = (orm.lineas || []).map((l) => {
            return LineaEntrega.reconstituir({
                id: l.id,
                entregaId: l.entregaId,
                lineaCosechaId: l.lineaCosechaId,
                cosechaId: l.cosechaId,
                productoId: l.productoId,
                partida: new PartidaCosecha(l.partida),
                cantidadDespachada: Number(l.cantidadDespachada),
                unidad: new UnidadMedidaSnapshot(l.unidadId, l.unidadCodigo, l.unidadSimbolo, l.unidadMagnitud),
            });
        });

        let recepcion: RecepcionConciliacion | undefined;
        if (orm.recepcion) {
            const totalDespachado = lineas.reduce((acc, l) => acc + l.cantidadDespachada, 0);
            const conciliacion = new ConciliacionMerma(
                totalDespachado,
                Number(orm.recepcion.cantidadAceptada),
                orm.recepcion.motivoDiferencia,
            );
            recepcion = RecepcionConciliacion.reconstituir({
                id: orm.recepcion.id,
                entregaId: orm.recepcion.entregaId,
                fechaRecepcion: orm.recepcion.fechaRecepcion,
                conciliacion,
                ticketDestinoArchivoId: orm.recepcion.ticketDestinoArchivoId,
            });
        }

        return EntregaCosecha.reconstituir({
            id: orm.id,
            empresaId: orm.empresaId,
            numeroRemito: new RemitoTraslado(orm.numeroRemito),
            destinoTerceroId: orm.destinoTerceroId,
            fechaSalida: orm.fechaSalida,
            transporte: new TrazabilidadTransporte(orm.choferNombre, orm.vehiculoPatente, orm.transportistaTerceroId),
            estado: orm.estado as EstadoEntrega,
            lineas,
            recepcion,
        });
    }

    public static aOrm(dominio: EntregaCosecha): EntregaCosechaTypeOrmEntity {
        const orm = new EntregaCosechaTypeOrmEntity();
        orm.id = dominio.id;
        orm.empresaId = dominio.empresaId;
        orm.numeroRemito = dominio.numeroRemito.valor;
        orm.destinoTerceroId = dominio.destinoTerceroId;
        orm.fechaSalida = dominio.fechaSalida;
        orm.choferNombre = dominio.transporte.choferNombre;
        orm.vehiculoPatente = dominio.transporte.vehiculoPatente;
        orm.transportistaTerceroId = dominio.transporte.transportistaTerceroId;
        orm.estado = dominio.estado;

        orm.lineas = dominio.lineas.map((l) => {
            const lOrm = new LineaEntregaTypeOrmEntity();
            lOrm.id = l.id;
            lOrm.entregaId = dominio.id;
            lOrm.lineaCosechaId = l.lineaCosechaId;
            lOrm.cosechaId = l.cosechaId;
            lOrm.productoId = l.productoId;
            lOrm.partida = l.partida.valor;
            lOrm.cantidadDespachada = l.cantidadDespachada;
            lOrm.unidadId = l.unidad.unidadId;
            lOrm.unidadCodigo = l.unidad.codigo;
            lOrm.unidadSimbolo = l.unidad.simbolo;
            lOrm.unidadMagnitud = l.unidad.magnitud;
            return lOrm;
        });

        if (dominio.recepcion) {
            const rOrm = new RecepcionConciliacionTypeOrmEntity();
            rOrm.id = dominio.recepcion.id;
            rOrm.entregaId = dominio.id;
            rOrm.fechaRecepcion = dominio.recepcion.fechaRecepcion;
            rOrm.cantidadAceptada = dominio.recepcion.conciliacion.cantidadAceptada;
            rOrm.cantidadDiferencia = dominio.recepcion.conciliacion.cantidadDiferencia;
            rOrm.motivoDiferencia = dominio.recepcion.conciliacion.motivoDiferencia;
            rOrm.ticketDestinoArchivoId = dominio.recepcion.ticketDestinoArchivoId;
            orm.recepcion = rOrm;
        }

        return orm;
    }
}
