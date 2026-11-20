import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Lote } from '../../dominio/agregados/lote';
import type { RepositorioLotes } from '../../dominio/repositorios/repositorio-lotes';
import type { GeoJsonPolygon } from '../../dominio/objetos-valor';
import { MapeadorLoteTypeOrm } from './mapeador-lote.typeorm';
import { LoteTypeOrmEntity } from './lote.typeorm-entity';
import { VersionGeometricaTypeOrmEntity } from './version-geometrica.typeorm-entity';

interface FilaVersionRaw {
    id: string;
    empresa_id: string;
    lote_id: string;
    geometria: string | GeoJsonPolygon;
    superficie_hectareas: string;
    vigente_desde: string | Date;
    vigente_hasta: string | Date | null;
    motivo: string;
    creado_en: string | Date;
    creado_por: string;
}

interface FilaTotal {
    total?: string;
}

@Injectable()
export class RepositorioLotesTypeOrm implements RepositorioLotes {
    constructor(private readonly dataSource: DataSource) {}

    public async guardar(lote: Lote): Promise<void> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const entidadLote = MapeadorLoteTypeOrm.aEntidad(lote);
            await queryRunner.manager.save(LoteTypeOrmEntity, entidadLote);

            // Guardar versiones geométricas
            for (const version of lote.versionesGeometricas) {
                const existe = await queryRunner.manager.findOne(VersionGeometricaTypeOrmEntity, {
                    where: { id: version.id },
                });

                if (existe) {
                    if (
                        version.vigenteHasta &&
                        (!existe.vigenteHasta || existe.vigenteHasta.getTime() !== version.vigenteHasta.getTime())
                    ) {
                        await queryRunner.query(`UPDATE versiones_geometricas_lote SET vigente_hasta = $1 WHERE id = $2`, [
                            version.vigenteHasta,
                            version.id,
                        ]);
                    }
                } else {
                    const geoJsonTexto = JSON.stringify(version.geometria.valor);
                    await queryRunner.query(
                        `
                        INSERT INTO versiones_geometricas_lote (
                            id, empresa_id, lote_id, geometria, superficie_hectareas,
                            vigente_desde, vigente_hasta, motivo, creado_en, creado_por
                        ) VALUES (
                            $1, $2, $3, ST_SetSRID(ST_GeomFromGeoJSON($4), 4326), $5,
                            $6, $7, $8, $9, $10
                        )
                        `,
                        [
                            version.id,
                            version.empresaId,
                            version.loteId,
                            geoJsonTexto,
                            version.superficieHectareas.valor,
                            version.vigenteDesde,
                            version.vigenteHasta,
                            version.motivo,
                            version.creadoEn,
                            version.creadoPor,
                        ],
                    );
                }
            }

            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    public async buscarPorId(id: string, empresaId: string): Promise<Lote | null> {
        const loteRepo = this.dataSource.getRepository(LoteTypeOrmEntity);
        const entidad = await loteRepo.findOne({
            where: { id, empresaId },
        });

        if (!entidad) {
            return null;
        }

        const versionesRaw: FilaVersionRaw[] = await this.dataSource.query<FilaVersionRaw[]>(
            `
            SELECT id, empresa_id, lote_id, ST_AsGeoJSON(geometria) AS geometria,
                   superficie_hectareas, vigente_desde, vigente_hasta, motivo, creado_en, creado_por
            FROM versiones_geometricas_lote
            WHERE lote_id = $1 AND empresa_id = $2
            ORDER BY vigente_desde ASC, creado_en ASC
            `,
            [id, empresaId],
        );

        const versionesEntidad: VersionGeometricaTypeOrmEntity[] = versionesRaw.map((r) => {
            const v = new VersionGeometricaTypeOrmEntity();
            v.id = r.id;
            v.empresaId = r.empresa_id;
            v.loteId = r.lote_id;
            v.geometria = typeof r.geometria === 'string' ? (JSON.parse(r.geometria) as GeoJsonPolygon) : r.geometria;
            v.superficieHectareas = parseFloat(r.superficie_hectareas);
            v.vigenteDesde = new Date(r.vigente_desde);
            v.vigenteHasta = r.vigente_hasta ? new Date(r.vigente_hasta) : null;
            v.motivo = r.motivo;
            v.creadoEn = new Date(r.creado_en);
            v.creadoPor = r.creado_por;
            return v;
        });

        return MapeadorLoteTypeOrm.aDominio(entidad, versionesEntidad);
    }

    public async existePorCodigoEnChacra(chacraId: string, codigoNormalizado: string, excluirLoteId?: string): Promise<boolean> {
        const params: unknown[] = [chacraId, codigoNormalizado];
        let exclusionSql = '';
        if (excluirLoteId) {
            params.push(excluirLoteId);
            exclusionSql = `AND id != $${params.length}`;
        }

        const resultado: FilaTotal[] = await this.dataSource.query<FilaTotal[]>(
            `
            SELECT COUNT(*)::text AS total
            FROM lotes
            WHERE chacra_id = $1 AND codigo_normalizado = $2 ${exclusionSql}
            `,
            params,
        );

        const total = parseInt(resultado[0]?.total ?? '0', 10);
        return total > 0;
    }
}
