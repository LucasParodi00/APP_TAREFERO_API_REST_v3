import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { PoligonoGeoJson } from '../../dominio/objetos-valor';
import { ErrorLotesSuperpuestos } from '../../dominio/errores';
import type { ResultadoValidacionEspacial, ServicioEspacial } from '../../aplicacion/puertos/servicio-espacial.puerto';

interface FilaArea {
    area_hectareas?: string;
}

interface FilaSuperpuestos {
    superpuestos?: string;
}

@Injectable()
export class ServicioEspacialPostGis implements ServicioEspacial {
    constructor(private readonly dataSource: DataSource) {}

    public async validarNoSuperposicionYCalcularSuperficie(
        empresaId: string,
        geometria: PoligonoGeoJson,
        excluirLoteId?: string,
    ): Promise<ResultadoValidacionEspacial> {
        const geoJsonTexto = JSON.stringify(geometria.valor);

        // 1. Calcular superficie geodésica en hectáreas (ST_Area en geography / 10000.0)
        const calculoArea: FilaArea[] = await this.dataSource.query<FilaArea[]>(
            `SELECT ST_Area(ST_SetSRID(ST_GeomFromGeoJSON($1), 4326)::geography) / 10000.0 AS area_hectareas`,
            [geoJsonTexto],
        );

        const areaHectareas = parseFloat(calculoArea[0]?.area_hectareas ?? '0');

        // 2. Comprobar superposiciones con geometrías vigentes de Lotes ACTIVOS de la misma Empresa
        // Se rechaza cuando: ST_Intersects(geometria, candidata) AND NOT ST_Touches(geometria, candidata)
        const params: unknown[] = [geoJsonTexto, empresaId];
        let exclusionSql = '';
        if (excluirLoteId) {
            params.push(excluirLoteId);
            exclusionSql = `AND l.id != $${params.length}`;
        }

        const superposicionCheck: FilaSuperpuestos[] = await this.dataSource.query<FilaSuperpuestos[]>(
            `
            SELECT COUNT(*)::text AS superpuestos
            FROM versiones_geometricas_lote v
            JOIN lotes l ON l.id = v.lote_id
            WHERE v.empresa_id = $2
              AND v.vigente_hasta IS NULL
              AND l.estado = 'ACTIVO'
              ${exclusionSql}
              AND ST_Intersects(v.geometria, ST_SetSRID(ST_GeomFromGeoJSON($1), 4326))
              AND NOT ST_Touches(v.geometria, ST_SetSRID(ST_GeomFromGeoJSON($1), 4326))
            `,
            params,
        );

        const cantidadSuperpuestos = parseInt(superposicionCheck[0]?.superpuestos ?? '0', 10);
        if (cantidadSuperpuestos > 0) {
            throw new ErrorLotesSuperpuestos();
        }

        return {
            superficieHectareas: Math.round(areaHectareas * 10000) / 10000,
        };
    }
}
