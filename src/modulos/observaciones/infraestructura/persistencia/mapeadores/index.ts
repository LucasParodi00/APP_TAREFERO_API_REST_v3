import { TipoObservacion } from '../../../dominio/agregados/tipo-observacion';
import { Observacion, RegistroHistorialObservacion, SnapshotObservacion } from '../../../dominio/agregados/observacion';
import { PeriodoFenologico } from '../../../dominio/agregados/periodo-fenologico';
import { ProblemaSanitario } from '../../../dominio/agregados/problema-sanitario';
import { EvidenciaObservacion } from '../../../dominio/entidades/evidencia-observacion';
import { DetalleSanitario } from '../../../dominio/entidades/detalle-sanitario';
import { SeguimientoSanitario } from '../../../dominio/entidades/seguimiento-sanitario';
import { PuntoGeografico } from '../../../dominio/objetos-valor/punto-geografico.vo';
import {
    ClasificacionTipoObservacion,
    EstadoTipoObservacion,
    EstadoObservacion,
    UrgenciaObservacion,
    EvaluacionFenologica,
    SeveridadSanitaria,
    NivelCertezaSanitaria,
    EvolucionSanitaria,
} from '../../../dominio/enumeraciones';
import { TipoObservacionTypeOrmEntity } from '../tipo-observacion.typeorm-entity';
import { ObservacionTypeOrmEntity } from '../observacion.typeorm-entity';
import { EvidenciaObservacionTypeOrmEntity } from '../evidencia-observacion.typeorm-entity';
import { PeriodoFenologicoTypeOrmEntity } from '../periodo-fenologico.typeorm-entity';
import { ProblemaSanitarioTypeOrmEntity } from '../problema-sanitario.typeorm-entity';
import { SeguimientoSanitarioTypeOrmEntity } from '../seguimiento-sanitario.typeorm-entity';

export class MapeadorTipoObservacionTypeOrm {
    public static aPersistencia(dominio: TipoObservacion): TipoObservacionTypeOrmEntity {
        const entity = new TipoObservacionTypeOrmEntity();
        entity.id = dominio.id;
        entity.empresaId = dominio.empresaId;
        entity.nombre = dominio.nombre;
        entity.descripcion = dominio.descripcion;
        entity.clasificacion = dominio.clasificacion;
        entity.estado = dominio.estado;
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;
        return entity;
    }

    public static aDominio(entity: TipoObservacionTypeOrmEntity): TipoObservacion {
        return TipoObservacion.reconstituir({
            id: entity.id,
            empresaId: entity.empresaId,
            nombre: entity.nombre,
            descripcion: entity.descripcion,
            clasificacion: entity.clasificacion as ClasificacionTipoObservacion,
            estado: entity.estado as EstadoTipoObservacion,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        });
    }
}

export class MapeadorEvidenciaObservacionTypeOrm {
    public static aPersistencia(dominio: EvidenciaObservacion): EvidenciaObservacionTypeOrmEntity {
        const entity = new EvidenciaObservacionTypeOrmEntity();
        entity.id = dominio.id;
        entity.empresaId = dominio.empresaId;
        entity.observacionId = dominio.observacionId;
        entity.archivoId = dominio.archivoId;
        entity.descripcion = dominio.descripcion;
        entity.vinculadoPorCuentaId = dominio.vinculadoPorCuentaId;
        entity.vinculadoEn = dominio.vinculadoEn;
        return entity;
    }

    public static aDominio(entity: EvidenciaObservacionTypeOrmEntity): EvidenciaObservacion {
        return EvidenciaObservacion.reconstituir({
            id: entity.id,
            empresaId: entity.empresaId,
            observacionId: entity.observacionId,
            archivoId: entity.archivoId,
            descripcion: entity.descripcion,
            vinculadoPorCuentaId: entity.vinculadoPorCuentaId,
            vinculadoEn: entity.vinculadoEn,
        });
    }
}

export class MapeadorPeriodoFenologicoTypeOrm {
    public static aPersistencia(dominio: PeriodoFenologico): PeriodoFenologicoTypeOrmEntity {
        const entity = new PeriodoFenologicoTypeOrmEntity();
        entity.id = dominio.id;
        entity.empresaId = dominio.empresaId;
        entity.implantacionId = dominio.implantacionId;
        entity.estadoFenologicoId = dominio.estadoFenologicoId;
        entity.fechaInicio = dominio.fechaInicio;
        entity.fechaFin = dominio.fechaFin;
        entity.nota = dominio.nota;
        entity.evaluacion = dominio.evaluacion;
        entity.version = dominio.version;
        entity.historialCorrecciones = dominio.historialCorrecciones.map((h) => ({
            versionAnterior: h.versionAnterior,
            motivoCambio: h.motivoCambio,
            modificadoPorCuentaId: h.modificadoPorCuentaId,
            modificadoEn: h.modificadoEn.toISOString(),
            snapshot: h.snapshot,
        }));
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;
        return entity;
    }

    public static aDominio(entity: PeriodoFenologicoTypeOrmEntity): PeriodoFenologico {
        const historial = (entity.historialCorrecciones || []).map((h) => ({
            versionAnterior: Number(h.versionAnterior),
            motivoCambio: String(h.motivoCambio),
            modificadoPorCuentaId: String(h.modificadoPorCuentaId),
            modificadoEn: new Date(String(h.modificadoEn)),
            snapshot: h.snapshot as Record<string, unknown>,
        }));

        return PeriodoFenologico.reconstituir({
            id: entity.id,
            empresaId: entity.empresaId,
            implantacionId: entity.implantacionId,
            estadoFenologicoId: entity.estadoFenologicoId,
            fechaInicio: entity.fechaInicio,
            fechaFin: entity.fechaFin,
            nota: entity.nota,
            evaluacion: entity.evaluacion as EvaluacionFenologica | null,
            version: entity.version,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
            historialCorrecciones: historial,
        });
    }
}

export class MapeadorProblemaSanitarioTypeOrm {
    public static aPersistencia(dominio: ProblemaSanitario): ProblemaSanitarioTypeOrmEntity {
        const entity = new ProblemaSanitarioTypeOrmEntity();
        entity.id = dominio.id;
        entity.empresaId = dominio.empresaId;
        entity.nombre = dominio.nombre;
        entity.descripcion = dominio.descripcion;
        entity.cultivoIds = [...dominio.cultivoIds];
        entity.estado = dominio.estado;
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;
        return entity;
    }

    public static aDominio(entity: ProblemaSanitarioTypeOrmEntity): ProblemaSanitario {
        return ProblemaSanitario.reconstituir({
            id: entity.id,
            empresaId: entity.empresaId,
            nombre: entity.nombre,
            descripcion: entity.descripcion,
            cultivoIds: entity.cultivoIds || [],
            estado: entity.estado as EstadoTipoObservacion,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        });
    }
}

export class MapeadorSeguimientoSanitarioTypeOrm {
    public static aPersistencia(dominio: SeguimientoSanitario, empresaId: string): SeguimientoSanitarioTypeOrmEntity {
        const entity = new SeguimientoSanitarioTypeOrmEntity();
        entity.id = dominio.id;
        entity.empresaId = empresaId;
        entity.observacionId = dominio.observacionId;
        entity.fechaHora = dominio.fechaHora;
        entity.evaluacion = dominio.evaluacion;
        entity.evolucion = dominio.evolucion;
        entity.registradoPorCuentaId = dominio.registradoPorCuentaId;
        entity.archivoIds = [...dominio.archivoIds];
        entity.creadoEn = dominio.creadoEn;
        return entity;
    }

    public static aDominio(entity: SeguimientoSanitarioTypeOrmEntity): SeguimientoSanitario {
        return SeguimientoSanitario.reconstituir({
            id: entity.id,
            observacionId: entity.observacionId,
            fechaHora: entity.fechaHora,
            evaluacion: entity.evaluacion,
            evolucion: entity.evolucion as EvolucionSanitaria,
            registradoPorCuentaId: entity.registradoPorCuentaId,
            archivoIds: entity.archivoIds || [],
            creadoEn: entity.creadoEn,
        });
    }
}

export class MapeadorObservacionTypeOrm {
    public static aPersistencia(dominio: Observacion): ObservacionTypeOrmEntity {
        const entity = new ObservacionTypeOrmEntity();
        entity.id = dominio.id;
        entity.empresaId = dominio.empresaId;
        entity.tipoObservacionId = dominio.tipoObservacionId;
        entity.nota = dominio.nota;
        entity.urgencia = dominio.urgencia;
        entity.momentoObservado = dominio.observadoEn;
        entity.registradoPorCuentaId = dominio.registradoPorCuentaId;
        entity.empleadoObservadorId = dominio.observadoPorEmpleadoId;
        entity.chacraId = dominio.chacraId;
        entity.loteId = dominio.loteId;
        entity.implantacionId = dominio.implantacionId;
        entity.ubicacionDescripcion = dominio.ubicacionDescripcion;
        entity.periodoFenologicoId = dominio.periodoFenologicoId;
        entity.estado = dominio.estado;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn;
        entity.actualizadoEn = dominio.actualizadoEn;
        entity.motivoResolucion = dominio.motivoResolucion;

        if (dominio.detalleSanitario) {
            entity.detalleSanitario = {
                sintomas: dominio.detalleSanitario.sintomas,
                problemaSanitarioId: dominio.detalleSanitario.problemaSanitarioId,
                severidad: dominio.detalleSanitario.severidad,
                nivelCerteza: dominio.detalleSanitario.nivelCerteza,
                cantidadPlantasAfectadas: dominio.detalleSanitario.cantidadPlantasAfectadas,
                porcentajeAfectado: dominio.detalleSanitario.porcentajeAfectado,
                superficieAfectadaHectareas: dominio.detalleSanitario.superficieAfectadaHectareas,
                confirmadoPorCuentaId: dominio.detalleSanitario.confirmadoPorCuentaId,
                confirmadoEn: dominio.detalleSanitario.confirmadoEn?.toISOString() ?? null,
            };
        } else {
            entity.detalleSanitario = null;
        }

        if (dominio.puntoGeografico) {
            entity.puntoGeografico = {
                type: 'Point',
                coordinates: [dominio.puntoGeografico.longitud, dominio.puntoGeografico.latitud],
            };
        } else {
            entity.puntoGeografico = null;
        }

        entity.historialVersiones = dominio.historialVersiones.map((h) => ({
            versionAnterior: h.versionAnterior,
            motivoCambio: h.motivoCambio,
            modificadoPorCuentaId: h.modificadoPorCuentaId,
            modificadoEn: h.modificadoEn.toISOString(),
            snapshot: h.snapshot,
        }));

        return entity;
    }

    public static aDominio(
        entity: ObservacionTypeOrmEntity,
        evidenciasEntities: EvidenciaObservacionTypeOrmEntity[] = [],
        seguimientosEntities: SeguimientoSanitarioTypeOrmEntity[] = [],
    ): Observacion {
        let punto: PuntoGeografico | null = null;
        if (entity.puntoGeografico && Array.isArray(entity.puntoGeografico.coordinates)) {
            const [lon, lat] = entity.puntoGeografico.coordinates;
            punto = PuntoGeografico.crear(lat, lon);
        }

        const evidencias = evidenciasEntities.map((e) => MapeadorEvidenciaObservacionTypeOrm.aDominio(e));
        const seguimientos = seguimientosEntities.map((s) => MapeadorSeguimientoSanitarioTypeOrm.aDominio(s));

        const historialVersiones: RegistroHistorialObservacion[] = (entity.historialVersiones || []).map((h) => ({
            versionAnterior: Number(h.versionAnterior),
            motivoCambio: String(h.motivoCambio),
            modificadoPorCuentaId: String(h.modificadoPorCuentaId),
            modificadoEn: new Date(String(h.modificadoEn)),
            snapshot: h.snapshot as unknown as SnapshotObservacion,
        }));

        let detalleSanitario: DetalleSanitario | null = null;
        if (entity.detalleSanitario) {
            const raw = entity.detalleSanitario;
            detalleSanitario = DetalleSanitario.crear({
                sintomas: typeof raw.sintomas === 'string' ? raw.sintomas : '',
                problemaSanitarioId: typeof raw.problemaSanitarioId === 'string' ? raw.problemaSanitarioId : null,
                severidad: (raw.severidad as SeveridadSanitaria) || null,
                nivelCerteza: (raw.nivelCerteza as NivelCertezaSanitaria) || NivelCertezaSanitaria.SOLO_HALLAZGO,
                cantidadPlantasAfectadas: typeof raw.cantidadPlantasAfectadas === 'number' ? raw.cantidadPlantasAfectadas : null,
                porcentajeAfectado: typeof raw.porcentajeAfectado === 'number' ? raw.porcentajeAfectado : null,
                superficieAfectadaHectareas:
                    typeof raw.superficieAfectadaHectareas === 'number' ? raw.superficieAfectadaHectareas : null,
                confirmadoPorCuentaId: typeof raw.confirmadoPorCuentaId === 'string' ? raw.confirmadoPorCuentaId : null,
                confirmadoEn: raw.confirmadoEn ? new Date(raw.confirmadoEn as string | number | Date) : null,
            });
        }

        return Observacion.reconstituir({
            id: entity.id,
            empresaId: entity.empresaId,
            tipoObservacionId: entity.tipoObservacionId,
            nota: entity.nota,
            urgencia: entity.urgencia as UrgenciaObservacion,
            observadoEn: entity.momentoObservado,
            registradoPorCuentaId: entity.registradoPorCuentaId,
            chacraId: entity.chacraId,
            loteId: entity.loteId,
            implantacionId: entity.implantacionId,
            puntoGeografico: punto,
            ubicacionDescripcion: entity.ubicacionDescripcion,
            periodoFenologicoId: entity.periodoFenologicoId,
            observadoPorEmpleadoId: entity.empleadoObservadorId,
            estado: entity.estado as EstadoObservacion,
            version: entity.version,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
            evidencias,
            historialVersiones,
            detalleSanitario,
            seguimientos,
            motivoResolucion: entity.motivoResolucion,
        });
    }
}
