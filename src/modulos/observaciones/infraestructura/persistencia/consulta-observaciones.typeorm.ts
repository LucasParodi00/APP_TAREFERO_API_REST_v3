import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import type { ConsultaObservacionesPuerto, FiltroListarObservaciones, RespuestaPaginada } from '../../aplicacion/puertos';
import type { ObservacionResumenLectura, ObservacionDetalleLectura, DetalleSanitarioLectura } from '../../aplicacion/modelos-lectura';
import type { UrgenciaObservacion, EstadoObservacion } from '../../dominio/enumeraciones';
import { ObservacionTypeOrmEntity } from './observacion.typeorm-entity';
import { TipoObservacionTypeOrmEntity } from './tipo-observacion.typeorm-entity';
import { EvidenciaObservacionTypeOrmEntity } from './evidencia-observacion.typeorm-entity';
import { SeguimientoSanitarioTypeOrmEntity } from './seguimiento-sanitario.typeorm-entity';
import { ProblemaSanitarioTypeOrmEntity } from './problema-sanitario.typeorm-entity';

interface FilaObservacionRaw {
    id: string;
    empresa_id: string;
    tipo_observacion_id: string;
    tipo_observacion_nombre: string;
    nota: string;
    urgencia: UrgenciaObservacion;
    estado: EstadoObservacion;
    momento_observado: string | Date;
    chacra_id: string | null;
    lote_id: string | null;
    implantacion_id: string | null;
    cantidad_evidencias: string | number;
    creado_en: string | Date;
    version: string | number;
}

@Injectable()
export class ConsultaObservacionesTypeOrm implements ConsultaObservacionesPuerto {
    private readonly obsRepo: Repository<ObservacionTypeOrmEntity>;
    private readonly evRepo: Repository<EvidenciaObservacionTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.obsRepo = this.dataSource.getRepository(ObservacionTypeOrmEntity);
        this.evRepo = this.dataSource.getRepository(EvidenciaObservacionTypeOrmEntity);
    }

    async listar(empresaId: string, filtro: FiltroListarObservaciones): Promise<RespuestaPaginada<ObservacionResumenLectura>> {
        const qb = this.obsRepo
            .createQueryBuilder('o')
            .innerJoin(TipoObservacionTypeOrmEntity, 't', 't.id = o.tipo_observacion_id')
            .leftJoin(EvidenciaObservacionTypeOrmEntity, 'e', 'e.observacion_id = o.id')
            .select([
                'o.id AS id',
                'o.empresa_id AS empresa_id',
                'o.tipo_observacion_id AS tipo_observacion_id',
                't.nombre AS tipo_observacion_nombre',
                'o.nota AS nota',
                'o.urgencia AS urgencia',
                'o.estado AS estado',
                'o.momento_observado AS momento_observado',
                'o.chacra_id AS chacra_id',
                'o.lote_id AS lote_id',
                'o.implantacion_id AS implantacion_id',
                'COUNT(e.id) AS cantidad_evidencias',
                'o.creado_en AS creado_en',
                'o.version AS version',
            ])
            .where('o.empresa_id = :empresaId', { empresaId })
            .groupBy('o.id, t.nombre');

        if (filtro.tipoObservacionId) {
            qb.andWhere('o.tipo_observacion_id = :tipoObservacionId', {
                tipoObservacionId: filtro.tipoObservacionId,
            });
        }
        if (filtro.urgencia) {
            qb.andWhere('o.urgencia = :urgencia', { urgencia: filtro.urgencia });
        }
        if (filtro.estado) {
            qb.andWhere('o.estado = :estado', { estado: filtro.estado });
        }
        if (filtro.chacraId) {
            qb.andWhere('o.chacra_id = :chacraId', { chacraId: filtro.chacraId });
        }
        if (filtro.loteId) {
            qb.andWhere('o.lote_id = :loteId', { loteId: filtro.loteId });
        }
        if (filtro.implantacionId) {
            qb.andWhere('o.implantacion_id = :implantacionId', {
                implantacionId: filtro.implantacionId,
            });
        }
        if (filtro.fechaDesde) {
            qb.andWhere('o.momento_observado >= :fechaDesde', { fechaDesde: filtro.fechaDesde });
        }
        if (filtro.fechaHasta) {
            qb.andWhere('o.momento_observado <= :fechaHasta', { fechaHasta: filtro.fechaHasta });
        }

        qb.orderBy('o.momento_observado', 'DESC');

        const limite = filtro.limite ?? 20;
        const desplazamiento = filtro.desplazamiento ?? 0;

        const rawTotal = await qb.getCount();
        const rawElementos = await qb.limit(limite).offset(desplazamiento).getRawMany<FilaObservacionRaw>();

        const elementos: ObservacionResumenLectura[] = rawElementos.map((r) => ({
            id: r.id,
            empresaId: r.empresa_id,
            tipoObservacionId: r.tipo_observacion_id,
            tipoObservacionNombre: r.tipo_observacion_nombre,
            nota: r.nota,
            urgencia: r.urgencia,
            estado: r.estado,
            momentoObservado: new Date(r.momento_observado),
            chacraId: r.chacra_id,
            loteId: r.lote_id,
            implantacionId: r.implantacion_id,
            cantidadEvidencias:
                typeof r.cantidad_evidencias === 'number' ? r.cantidad_evidencias : parseInt(r.cantidad_evidencias, 10) || 0,
            creadoEn: new Date(r.creado_en),
            version: typeof r.version === 'number' ? r.version : parseInt(String(r.version), 10) || 1,
        }));

        return {
            elementos,
            total: rawTotal,
            limite,
            desplazamiento,
        };
    }

    async consultarPorId(empresaId: string, id: string): Promise<ObservacionDetalleLectura | null> {
        const obsEntity = await this.obsRepo.findOne({
            where: { id, empresaId },
        });

        if (!obsEntity) {
            return null;
        }

        const tipo = await this.dataSource.getRepository(TipoObservacionTypeOrmEntity).findOne({
            where: { id: obsEntity.tipoObservacionId, empresaId },
        });

        const evidencias = await this.evRepo.find({
            where: { observacionId: id, empresaId },
            order: { vinculadoEn: 'ASC' },
        });

        let punto: { latitud: number; longitud: number } | null = null;
        if (obsEntity.puntoGeografico && Array.isArray(obsEntity.puntoGeografico.coordinates)) {
            const [lon, lat] = obsEntity.puntoGeografico.coordinates;
            punto = { latitud: lat, longitud: lon };
        }

        const seguimientosEntities = await this.dataSource.getRepository(SeguimientoSanitarioTypeOrmEntity).find({
            where: { observacionId: id, empresaId },
            order: { fechaHora: 'ASC' },
        });

        let detalleSanitario: DetalleSanitarioLectura | null = null;
        if (obsEntity.detalleSanitario) {
            const raw = obsEntity.detalleSanitario;
            let problemaNombre: string | null = null;
            if (raw.problemaSanitarioId && typeof raw.problemaSanitarioId === 'string') {
                const probId = raw.problemaSanitarioId;
                const prob = await this.dataSource.getRepository(ProblemaSanitarioTypeOrmEntity).findOne({
                    where: { id: probId, empresaId },
                });
                problemaNombre = prob?.nombre ?? null;
            }

            detalleSanitario = {
                sintomas: typeof raw.sintomas === 'string' ? raw.sintomas : '',
                problemaSanitarioId: typeof raw.problemaSanitarioId === 'string' ? raw.problemaSanitarioId : null,
                problemaSanitarioNombre: problemaNombre,
                severidad: typeof raw.severidad === 'string' ? raw.severidad : null,
                nivelCerteza: typeof raw.nivelCerteza === 'string' ? raw.nivelCerteza : 'SOLO_HALLAZGO',
                cantidadPlantasAfectadas: typeof raw.cantidadPlantasAfectadas === 'number' ? raw.cantidadPlantasAfectadas : null,
                porcentajeAfectado: typeof raw.porcentajeAfectado === 'number' ? raw.porcentajeAfectado : null,
                superficieAfectadaHectareas:
                    typeof raw.superficieAfectadaHectareas === 'number' ? raw.superficieAfectadaHectareas : null,
                confirmadoPorCuentaId: typeof raw.confirmadoPorCuentaId === 'string' ? raw.confirmadoPorCuentaId : null,
                confirmadoEn: raw.confirmadoEn ? new Date(raw.confirmadoEn as string | number | Date) : null,
            };
        }

        return {
            id: obsEntity.id,
            empresaId: obsEntity.empresaId,
            tipoObservacionId: obsEntity.tipoObservacionId,
            tipoObservacionNombre: tipo?.nombre ?? '',
            nota: obsEntity.nota,
            urgencia: obsEntity.urgencia,
            estado: obsEntity.estado,
            momentoObservado: obsEntity.momentoObservado,
            registradoPorCuentaId: obsEntity.registradoPorCuentaId,
            empleadoObservadorId: obsEntity.empleadoObservadorId,
            chacraId: obsEntity.chacraId,
            loteId: obsEntity.loteId,
            implantacionId: obsEntity.implantacionId,
            puntoGeografico: punto,
            descripcionUbicacion: obsEntity.ubicacionDescripcion,
            periodoFenologicoId: obsEntity.periodoFenologicoId,
            version: obsEntity.version,
            creadoEn: obsEntity.creadoEn,
            actualizadoEn: obsEntity.actualizadoEn,
            motivoResolucion: obsEntity.motivoResolucion,
            detalleSanitario,
            seguimientos: seguimientosEntities.map((s) => ({
                id: s.id,
                observacionId: s.observacionId,
                fechaHora: s.fechaHora,
                evaluacion: s.evaluacion,
                evolucion: s.evolucion,
                registradoPorCuentaId: s.registradoPorCuentaId,
                archivoIds: s.archivoIds || [],
                creadoEn: s.creadoEn,
            })),
            evidencias: evidencias.map((e) => ({
                id: e.id,
                empresaId: e.empresaId,
                observacionId: e.observacionId,
                archivoId: e.archivoId,
                descripcion: e.descripcion,
                vinculadoPorCuentaId: e.vinculadoPorCuentaId,
                vinculadoEn: e.vinculadoEn,
            })),
            historialVersiones: (obsEntity.historialVersiones || []).map((h) => ({
                versionAnterior: Number(h.versionAnterior),
                motivoCambio: String(h.motivoCambio),
                modificadoPorCuentaId: String(h.modificadoPorCuentaId),
                modificadoEn: new Date(String(h.modificadoEn)),
                snapshot: h.snapshot as Record<string, unknown>,
            })),
        };
    }
}
