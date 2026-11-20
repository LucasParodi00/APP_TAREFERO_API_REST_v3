import { TipoObservacion } from '../../../dominio/agregados/tipo-observacion';
import { Observacion, RegistroHistorialObservacion } from '../../../dominio/agregados/observacion';
import { EvidenciaObservacion } from '../../../dominio/entidades/evidencia-observacion';
import { PuntoGeografico } from '../../../dominio/objetos-valor/punto-geografico.vo';
import {
    ClasificacionTipoObservacion,
    EstadoTipoObservacion,
    EstadoObservacion,
    UrgenciaObservacion,
} from '../../../dominio/enumeraciones';
import { TipoObservacionTypeOrmEntity } from '../tipo-observacion.typeorm-entity';
import { ObservacionTypeOrmEntity } from '../observacion.typeorm-entity';
import { EvidenciaObservacionTypeOrmEntity } from '../evidencia-observacion.typeorm-entity';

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
    ): Observacion {
        let punto: PuntoGeografico | null = null;
        if (entity.puntoGeografico && Array.isArray(entity.puntoGeografico.coordinates)) {
            const [lon, lat] = entity.puntoGeografico.coordinates;
            punto = PuntoGeografico.crear(lat, lon);
        }

        const evidencias = evidenciasEntities.map((e) => MapeadorEvidenciaObservacionTypeOrm.aDominio(e));

        const historialVersiones: RegistroHistorialObservacion[] = (entity.historialVersiones || []).map((h) => ({
            versionAnterior: Number(h.versionAnterior),
            motivoCambio: String(h.motivoCambio),
            modificadoPorCuentaId: String(h.modificadoPorCuentaId),
            modificadoEn: new Date(String(h.modificadoEn)),
            snapshot: h.snapshot as Record<string, unknown>,
        }));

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
        });
    }
}
