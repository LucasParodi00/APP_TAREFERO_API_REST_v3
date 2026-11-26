import { Cosecha } from '../../../dominio/agregados/cosecha';
import { LineaCosecha } from '../../../dominio/entidades/linea-cosecha';
import { PesajeCosecha } from '../../../dominio/entidades/pesaje-cosecha';
import { EstadoCosecha } from '../../../dominio/enumeraciones/estado-cosecha.enum';
import { MomentoPesaje } from '../../../dominio/enumeraciones/momento-pesaje.enum';
import { ContextoAgronomicoSnapshot } from '../../../dominio/objetos-valor/contexto-agronomico-snapshot.vo';
import { PartidaCosecha } from '../../../dominio/objetos-valor/partida-cosecha.vo';
import { UnidadMedidaSnapshot } from '../../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { PesadaBascula } from '../../../dominio/objetos-valor/pesada-bascula.vo';
import { CosechaTypeOrmEntity } from '../entidades/cosecha.typeorm-entity';
import { LineaCosechaTypeOrmEntity } from '../entidades/linea-cosecha.typeorm-entity';
import { PesajeCosechaTypeOrmEntity } from '../entidades/pesaje-cosecha.typeorm-entity';

export class CosechaTypeOrmMapeador {
    public static aDominio(orm: CosechaTypeOrmEntity): Cosecha {
        const lineas = (orm.lineas || []).map((l) => {
            return LineaCosecha.reconstituir({
                id: l.id,
                cosechaId: l.cosechaId,
                productoId: l.productoId,
                partida: new PartidaCosecha(l.partida),
                clasificacion: l.clasificacion,
                cantidadTotal: Number(l.cantidadTotal),
                cantidadAlmacenada: Number(l.cantidadAlmacenada || 0),
                cantidadDespachada: Number(l.cantidadDespachada || 0),
                unidad: new UnidadMedidaSnapshot(l.unidadId, l.unidadCodigo, l.unidadSimbolo, l.unidadMagnitud),
            });
        });

        const pesajes = (orm.pesajes || []).map((p) => {
            return PesajeCosecha.reconstituir({
                id: p.id,
                cosechaId: p.cosechaId,
                empresaId: p.empresaId,
                fecha: p.fecha,
                pesada: new PesadaBascula(Number(p.pesoBruto), Number(p.pesoTara)),
                balanza: p.balanza,
                momento: p.momento as MomentoPesaje,
                ticketArchivoId: p.ticketArchivoId,
                observaciones: p.observaciones,
            });
        });

        const contexto = new ContextoAgronomicoSnapshot(
            orm.chacraId,
            orm.loteId,
            orm.implantacionId,
            orm.cicloProductivoId,
            orm.laborId,
        );

        return Cosecha.reconstituir({
            id: orm.id,
            empresaId: orm.empresaId,
            fecha: orm.fecha,
            responsableId: orm.responsableId,
            contextoAgronomico: contexto,
            estado: orm.estado as EstadoCosecha,
            lineas,
            pesajes,
            observaciones: orm.observaciones,
        });
    }

    public static aOrm(dominio: Cosecha): CosechaTypeOrmEntity {
        const orm = new CosechaTypeOrmEntity();
        orm.id = dominio.id;
        orm.empresaId = dominio.empresaId;
        orm.fecha = dominio.fecha;
        orm.responsableId = dominio.responsableId;
        orm.chacraId = dominio.contextoAgronomico.chacraId;
        orm.loteId = dominio.contextoAgronomico.loteId;
        orm.implantacionId = dominio.contextoAgronomico.implantacionId;
        orm.cicloProductivoId = dominio.contextoAgronomico.cicloProductivoId;
        orm.laborId = dominio.contextoAgronomico.laborId;
        orm.estado = dominio.estado;
        orm.observaciones = dominio.observaciones;

        orm.lineas = dominio.lineas.map((l) => {
            const lOrm = new LineaCosechaTypeOrmEntity();
            lOrm.id = l.id;
            lOrm.cosechaId = dominio.id;
            lOrm.productoId = l.productoId;
            lOrm.partida = l.partida.valor;
            lOrm.clasificacion = l.clasificacion;
            lOrm.cantidadTotal = l.cantidadTotal;
            lOrm.cantidadAlmacenada = l.cantidadAlmacenada;
            lOrm.cantidadDespachada = l.cantidadDespachada;
            lOrm.unidadId = l.unidad.unidadId;
            lOrm.unidadCodigo = l.unidad.codigo;
            lOrm.unidadSimbolo = l.unidad.simbolo;
            lOrm.unidadMagnitud = l.unidad.magnitud;
            return lOrm;
        });

        orm.pesajes = dominio.pesajes.map((p) => {
            const pOrm = new PesajeCosechaTypeOrmEntity();
            pOrm.id = p.id;
            pOrm.cosechaId = dominio.id;
            pOrm.empresaId = dominio.empresaId;
            pOrm.fecha = p.fecha;
            pOrm.pesoBruto = p.pesada.pesoBruto;
            pOrm.pesoTara = p.pesada.pesoTara;
            pOrm.pesoNeto = p.pesada.pesoNeto;
            pOrm.balanza = p.balanza;
            pOrm.momento = p.momento;
            pOrm.ticketArchivoId = p.ticketArchivoId;
            pOrm.observaciones = p.observaciones;
            return pOrm;
        });

        return orm;
    }
}
