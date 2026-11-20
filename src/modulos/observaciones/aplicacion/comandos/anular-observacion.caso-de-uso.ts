import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { RELOJ } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado, ErrorObservacionNoEncontrada, ErrorVersionConflicto } from '../../dominio';
import type { RepositorioObservaciones } from '../../dominio';
import { TOKEN_REPOSITORIO_OBSERVACIONES } from '../puertos';
import type { ObservacionDetalleLectura } from '../modelos-lectura';

export interface ComandoAnularObservacion {
    id: string;
    motivo: string;
    ifMatchVersion?: number;
}

@Injectable()
export class AnularObservacionCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_OBSERVACIONES)
        private readonly repositorioObs: RepositorioObservaciones,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoAnularObservacion, contexto: ContextoSolicitud): Promise<ObservacionDetalleLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const obs = await this.repositorioObs.obtenerPorId(comando.id, empresaId);
        if (!obs) {
            throw new ErrorObservacionNoEncontrada(comando.id);
        }

        if (comando.ifMatchVersion !== undefined && comando.ifMatchVersion !== null) {
            if (obs.version !== comando.ifMatchVersion) {
                throw new ErrorVersionConflicto(
                    `Conflicto de concurrencia: la versión esperada es ${comando.ifMatchVersion} pero la actual es ${obs.version}.`,
                );
            }
        }

        const ahora = this.reloj.ahora();
        obs.anular(comando.motivo, contexto.actorId, ahora);

        await this.repositorioObs.guardar(obs);

        return {
            id: obs.id,
            empresaId: obs.empresaId,
            tipoObservacionId: obs.tipoObservacionId,
            tipoObservacionNombre: '',
            nota: obs.nota,
            urgencia: obs.urgencia,
            estado: obs.estado,
            momentoObservado: obs.observadoEn,
            registradoPorCuentaId: obs.registradoPorCuentaId,
            empleadoObservadorId: obs.observadoPorEmpleadoId,
            chacraId: obs.chacraId,
            loteId: obs.loteId,
            implantacionId: obs.implantacionId,
            puntoGeografico: obs.puntoGeografico
                ? { latitud: obs.puntoGeografico.latitud, longitud: obs.puntoGeografico.longitud }
                : null,
            descripcionUbicacion: obs.ubicacionDescripcion,
            periodoFenologicoId: obs.periodoFenologicoId,
            version: obs.version,
            creadoEn: obs.creadoEn,
            actualizadoEn: obs.actualizadoEn,
            evidencias: obs.evidencias.map((e) => ({
                id: e.id,
                empresaId: e.empresaId,
                observacionId: e.observacionId,
                archivoId: e.archivoId,
                descripcion: e.descripcion,
                vinculadoPorCuentaId: e.vinculadoPorCuentaId,
                vinculadoEn: e.vinculadoEn,
            })),
            historialVersiones: obs.historialVersiones.map((h) => ({
                versionAnterior: h.versionAnterior,
                motivoCambio: h.motivoCambio,
                modificadoPorCuentaId: h.modificadoPorCuentaId,
                modificadoEn: h.modificadoEn,
                snapshot: h.snapshot as unknown as Record<string, unknown>,
            })),
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto?.permisos?.includes('OBS-UC-011') || contexto?.roles?.includes('ADMINISTRADOR');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para corregir o anular observaciones (OBS-UC-011).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
