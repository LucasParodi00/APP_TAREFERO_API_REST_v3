import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ResultadoPaginado, type CriteriosPaginacion } from '../../../../comun/aplicacion';
import { EstadoLote, CondicionGeometricaLote, type TipoSuelo, type SistemaRiegoPrincipal } from '../../dominio/enumeraciones';
import type { GeoJsonPolygon } from '../../dominio/objetos-valor';
import type { ConsultaLotes, FiltrosListadoLotes } from '../../aplicacion/consultas/consulta-lotes.puerto';
import type { LoteDetalleLectura, LoteResumenLectura, VersionGeometricaLectura } from '../../aplicacion/modelos-lectura';
import type { LotePublico } from '../../aplicacion/puertos/resolvedor-lote-publico.puerto';

interface FilaLoteDetalleRaw {
    id: string;
    empresa_id: string;
    chacra_id: string;
    codigo: string;
    nombre: string;
    estado: string;
    tipo_suelo: string | null;
    sistema_riego: string | null;
    notas: string | null;
    version: number;
    creado_en: string | Date;
    creado_por: string;
    actualizado_en: string | Date;
    actualizado_por: string;
    ver_id: string | null;
    ver_superficie: string | null;
    ver_vigente_desde: string | Date | null;
    ver_vigente_hasta: string | Date | null;
    ver_motivo: string | null;
    ver_creado_en: string | Date | null;
    ver_creado_por: string | null;
    ver_geometria: string | GeoJsonPolygon | null;
}

interface FilaLoteResumenRaw {
    id: string;
    empresa_id: string;
    chacra_id: string;
    codigo: string;
    nombre: string;
    estado: string;
    version: number;
    ver_id: string | null;
    ver_superficie: string | null;
}

interface FilaVersionGeometricaRaw {
    id: string;
    lote_id: string;
    geometria: string | GeoJsonPolygon;
    superficie_hectareas: string;
    vigente_desde: string | Date;
    vigente_hasta: string | Date | null;
    motivo: string;
    creado_en: string | Date;
    creado_por: string;
}

interface FilaConteo {
    total?: string;
}

interface FilaLotePublicoRaw {
    id: string;
    empresa_id: string;
    chacra_id: string;
    codigo: string;
    estado: string;
    superficie_hectareas: string | null;
}

@Injectable()
export class ConsultaLotesTypeOrm implements ConsultaLotes {
    constructor(private readonly dataSource: DataSource) {}

    public async obtenerPorId(id: string, empresaId: string): Promise<LoteDetalleLectura | null> {
        const filas: FilaLoteDetalleRaw[] = await this.dataSource.query<FilaLoteDetalleRaw[]>(
            `
            SELECT l.id, l.empresa_id, l.chacra_id, l.codigo, l.nombre, l.estado,
                   l.tipo_suelo, l.sistema_riego, l.notas, l.version,
                   l.creado_en, l.creado_por, l.actualizado_en, l.actualizado_por,
                   v.id AS ver_id, v.superficie_hectareas AS ver_superficie,
                   v.vigente_desde AS ver_vigente_desde, v.vigente_hasta AS ver_vigente_hasta,
                   v.motivo AS ver_motivo, v.creado_en AS ver_creado_en, v.creado_por AS ver_creado_por,
                   ST_AsGeoJSON(v.geometria) AS ver_geometria
            FROM lotes l
            LEFT JOIN versiones_geometricas_lote v ON v.lote_id = l.id AND v.vigente_hasta IS NULL
            WHERE l.id = $1 AND l.empresa_id = $2
            `,
            [id, empresaId],
        );

        if (filas.length === 0) {
            return null;
        }

        const r = filas[0];
        let versionVigente: VersionGeometricaLectura | null = null;
        if (r.ver_id && r.ver_superficie && r.ver_vigente_desde && r.ver_creado_en && r.ver_creado_por && r.ver_geometria) {
            versionVigente = {
                id: r.ver_id,
                loteId: r.id,
                geometria:
                    typeof r.ver_geometria === 'string' ? (JSON.parse(r.ver_geometria) as GeoJsonPolygon) : r.ver_geometria,
                superficieHectareas: parseFloat(r.ver_superficie),
                vigenteDesde: new Date(r.ver_vigente_desde),
                vigenteHasta: r.ver_vigente_hasta ? new Date(r.ver_vigente_hasta) : null,
                motivo: r.ver_motivo ?? '',
                creadoEn: new Date(r.ver_creado_en),
                creadoPor: r.ver_creado_por,
            };
        }

        return {
            id: r.id,
            empresaId: r.empresa_id,
            chacraId: r.chacra_id,
            codigo: r.codigo,
            nombre: r.nombre,
            estado: r.estado as EstadoLote,
            condicionGeometrica: versionVigente ? CondicionGeometricaLote.DELIMITADO : CondicionGeometricaLote.SIN_DELIMITAR,
            superficieOficialHectareas: versionVigente ? versionVigente.superficieHectareas : null,
            tipoSuelo: (r.tipo_suelo as TipoSuelo) || null,
            sistemaRiego: (r.sistema_riego as SistemaRiegoPrincipal) || null,
            notas: r.notas,
            version: r.version,
            versionGeometricaVigente: versionVigente,
            creadoEn: new Date(r.creado_en),
            actualizadoEn: new Date(r.actualizado_en),
            creadoPor: r.creado_por,
            actualizadoPor: r.actualizado_por,
        };
    }

    public async listar(
        filtros: FiltrosListadoLotes,
        paginacion: CriteriosPaginacion,
    ): Promise<ResultadoPaginado<LoteResumenLectura>> {
        const condiciones: string[] = ['l.empresa_id = $1'];
        const params: unknown[] = [filtros.empresaId];

        if (filtros.chacraId) {
            params.push(filtros.chacraId);
            condiciones.push(`l.chacra_id = $${params.length}`);
        } else if (filtros.chacraIdsPermitidas && filtros.chacraIdsPermitidas.length > 0) {
            params.push(filtros.chacraIdsPermitidas);
            condiciones.push(`l.chacra_id = ANY($${params.length})`);
        }

        if (filtros.estado) {
            params.push(filtros.estado);
            condiciones.push(`l.estado = $${params.length}`);
        }

        if (filtros.condicionGeometrica) {
            if (filtros.condicionGeometrica === CondicionGeometricaLote.DELIMITADO) {
                condiciones.push(`v.id IS NOT NULL`);
            } else if (filtros.condicionGeometrica === CondicionGeometricaLote.SIN_DELIMITAR) {
                condiciones.push(`v.id IS NULL`);
            }
        }

        const whereClause = condiciones.join(' AND ');

        // Conteo total
        const conteoRaw: FilaConteo[] = await this.dataSource.query<FilaConteo[]>(
            `
            SELECT COUNT(*)::text AS total
            FROM lotes l
            LEFT JOIN versiones_geometricas_lote v ON v.lote_id = l.id AND v.vigente_hasta IS NULL
            WHERE ${whereClause}
            `,
            params,
        );
        const total = parseInt(conteoRaw[0]?.total ?? '0', 10);

        // Datos paginados con orden determinista
        params.push(paginacion.limite);
        const limiteParam = params.length;
        params.push(paginacion.desplazamiento);
        const offsetParam = params.length;

        const filas: FilaLoteResumenRaw[] = await this.dataSource.query<FilaLoteResumenRaw[]>(
            `
            SELECT l.id, l.empresa_id, l.chacra_id, l.codigo, l.nombre, l.estado, l.version,
                   v.id AS ver_id, v.superficie_hectareas AS ver_superficie
            FROM lotes l
            LEFT JOIN versiones_geometricas_lote v ON v.lote_id = l.id AND v.vigente_hasta IS NULL
            WHERE ${whereClause}
            ORDER BY l.creado_en DESC, l.id ASC
            LIMIT $${limiteParam} OFFSET $${offsetParam}
            `,
            params,
        );

        const datos: LoteResumenLectura[] = filas.map((r) => ({
            id: r.id,
            empresaId: r.empresa_id,
            chacraId: r.chacra_id,
            codigo: r.codigo,
            nombre: r.nombre,
            estado: r.estado as EstadoLote,
            condicionGeometrica: r.ver_id ? CondicionGeometricaLote.DELIMITADO : CondicionGeometricaLote.SIN_DELIMITAR,
            superficieOficialHectareas: r.ver_superficie ? parseFloat(r.ver_superficie) : null,
            version: r.version,
        }));

        return ResultadoPaginado.crear(datos, total, paginacion);
    }

    public async obtenerVersionesGeometricas(loteId: string, empresaId: string): Promise<VersionGeometricaLectura[]> {
        const filas: FilaVersionGeometricaRaw[] = await this.dataSource.query<FilaVersionGeometricaRaw[]>(
            `
            SELECT id, lote_id, ST_AsGeoJSON(geometria) AS geometria,
                   superficie_hectareas, vigente_desde, vigente_hasta,
                   motivo, creado_en, creado_por
            FROM versiones_geometricas_lote
            WHERE lote_id = $1 AND empresa_id = $2
            ORDER BY vigente_desde DESC, creado_en DESC
            `,
            [loteId, empresaId],
        );

        return filas.map((r) => ({
            id: r.id,
            loteId: r.lote_id,
            geometria: typeof r.geometria === 'string' ? (JSON.parse(r.geometria) as GeoJsonPolygon) : r.geometria,
            superficieHectareas: parseFloat(r.superficie_hectareas),
            vigenteDesde: new Date(r.vigente_desde),
            vigenteHasta: r.vigente_hasta ? new Date(r.vigente_hasta) : null,
            motivo: r.motivo,
            creadoEn: new Date(r.creado_en),
            creadoPor: r.creado_por,
        }));
    }

    public async contarLotesActivosPorChacra(chacraId: string, empresaId: string): Promise<number> {
        const filas: FilaConteo[] = await this.dataSource.query<FilaConteo[]>(
            `
            SELECT COUNT(*)::text AS total
            FROM lotes
            WHERE chacra_id = $1 AND empresa_id = $2 AND estado = 'ACTIVO'
            `,
            [chacraId, empresaId],
        );

        return parseInt(filas[0]?.total ?? '0', 10);
    }

    public async resolverPublicoPorId(loteId: string): Promise<LotePublico | null> {
        const filas: FilaLotePublicoRaw[] = await this.dataSource.query<FilaLotePublicoRaw[]>(
            `
            SELECT l.id, l.empresa_id, l.chacra_id, l.codigo, l.estado,
                   v.superficie_hectareas
            FROM lotes l
            LEFT JOIN versiones_geometricas_lote v ON v.lote_id = l.id AND v.vigente_hasta IS NULL
            WHERE l.id = $1
            `,
            [loteId],
        );

        if (filas.length === 0) {
            return null;
        }

        const r = filas[0];
        return {
            id: r.id,
            empresaId: r.empresa_id,
            chacraId: r.chacra_id,
            codigo: r.codigo,
            estado: r.estado as 'ACTIVO' | 'INACTIVO',
            superficieOficialHectareas: r.superficie_hectareas ? parseFloat(r.superficie_hectareas) : null,
        };
    }
}
