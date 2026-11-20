import { Lote } from '../../dominio/agregados/lote';
import { VersionGeometrica } from '../../dominio/entidades/version-geometrica';
import { CodigoLote, NombreLote, PoligonoGeoJson, SuperficieHectareas, type GeoJsonPolygon } from '../../dominio/objetos-valor';
import { EstadoLote, TipoSuelo, SistemaRiegoPrincipal } from '../../dominio/enumeraciones';
import { LoteTypeOrmEntity } from './lote.typeorm-entity';
import { VersionGeometricaTypeOrmEntity } from './version-geometrica.typeorm-entity';

export class MapeadorLoteTypeOrm {
    public static aEntidad(dominio: Lote): LoteTypeOrmEntity {
        const entidad = new LoteTypeOrmEntity();
        entidad.id = dominio.id;
        entidad.empresaId = dominio.empresaId;
        entidad.chacraId = dominio.chacraId;
        entidad.codigo = dominio.codigo.valor;
        entidad.codigoNormalizado = dominio.codigo.claveNormalizada;
        entidad.nombre = dominio.nombre.valor;
        entidad.estado = dominio.estado;
        entidad.tipoSuelo = dominio.tipoSuelo;
        entidad.sistemaRiego = dominio.sistemaRiego;
        entidad.notas = dominio.notas;
        entidad.creadoEn = dominio.creadoEn;
        entidad.creadoPor = dominio.creadoPor;
        entidad.actualizadoEn = dominio.actualizadoEn;
        entidad.actualizadoPor = dominio.actualizadoPor;
        entidad.version = dominio.version;
        return entidad;
    }

    public static versionAEntidad(dominio: VersionGeometrica): VersionGeometricaTypeOrmEntity {
        const entidad = new VersionGeometricaTypeOrmEntity();
        entidad.id = dominio.id;
        entidad.empresaId = dominio.empresaId;
        entidad.loteId = dominio.loteId;
        entidad.geometria = dominio.geometria.valor;
        entidad.superficieHectareas = dominio.superficieHectareas.valor;
        entidad.vigenteDesde = dominio.vigenteDesde;
        entidad.vigenteHasta = dominio.vigenteHasta;
        entidad.motivo = dominio.motivo;
        entidad.creadoEn = dominio.creadoEn;
        entidad.creadoPor = dominio.creadoPor;
        return entidad;
    }

    public static aDominio(entidad: LoteTypeOrmEntity, versionesEntidad: VersionGeometricaTypeOrmEntity[] = []): Lote {
        const versiones = versionesEntidad.map((v) => {
            const geoJson = typeof v.geometria === 'string' ? (JSON.parse(v.geometria) as GeoJsonPolygon) : v.geometria;
            return VersionGeometrica.reconstituir({
                id: v.id,
                empresaId: v.empresaId,
                loteId: v.loteId,
                geometria: PoligonoGeoJson.crear(geoJson),
                superficieHectareas: SuperficieHectareas.crear(
                    typeof v.superficieHectareas === 'string' ? parseFloat(v.superficieHectareas) : v.superficieHectareas,
                ),
                vigenteDesde: v.vigenteDesde,
                vigenteHasta: v.vigenteHasta,
                motivo: v.motivo,
                creadoEn: v.creadoEn,
                creadoPor: v.creadoPor,
            });
        });

        const versionVigente = versiones.find((v) => v.esVigente()) ?? null;

        return Lote.reconstituir({
            id: entidad.id,
            empresaId: entidad.empresaId,
            chacraId: entidad.chacraId,
            codigo: CodigoLote.crear(entidad.codigo),
            nombre: NombreLote.crear(entidad.nombre),
            estado: entidad.estado as EstadoLote,
            tipoSuelo: (entidad.tipoSuelo as TipoSuelo) || null,
            sistemaRiego: (entidad.sistemaRiego as SistemaRiegoPrincipal) || null,
            notas: entidad.notas,
            version: entidad.version,
            creadoEn: entidad.creadoEn,
            actualizadoEn: entidad.actualizadoEn,
            creadoPor: entidad.creadoPor,
            actualizadoPor: entidad.actualizadoPor,
            versionGeometricaVigente: versionVigente,
            versionesGeometricas: versiones,
        });
    }
}
