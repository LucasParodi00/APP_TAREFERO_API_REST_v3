import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import { EvidenciaObservacion, ErrorAccesoDenegado, ErrorEvidenciaInvalida, ErrorObservacionNoEncontrada } from '../../dominio';
import type { RepositorioObservaciones } from '../../dominio';
import type { ServicioArchivosObservacionesPuerto } from '../puertos';
import { TOKEN_REPOSITORIO_OBSERVACIONES, TOKEN_SERVICIO_ARCHIVOS_OBSERVACIONES } from '../puertos';
import type { EvidenciaObservacionLectura } from '../modelos-lectura';

export interface ComandoAdjuntarEvidencia {
    observacionId: string;
    archivoId: string;
    descripcion?: string | null;
}

@Injectable()
export class AdjuntarEvidenciaCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_OBSERVACIONES)
        private readonly repositorioObs: RepositorioObservaciones,
        @Inject(TOKEN_SERVICIO_ARCHIVOS_OBSERVACIONES)
        private readonly servicioArchivos: ServicioArchivosObservacionesPuerto,
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorId: GeneradorIdentificadores,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoAdjuntarEvidencia, contexto: ContextoSolicitud): Promise<EvidenciaObservacionLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const obs = await this.repositorioObs.obtenerPorId(comando.observacionId, empresaId);
        if (!obs) {
            throw new ErrorObservacionNoEncontrada(comando.observacionId);
        }

        const archivoValido = await this.servicioArchivos.validarArchivoPerteneceAEmpresa(empresaId, comando.archivoId);
        if (!archivoValido) {
            throw new ErrorEvidenciaInvalida('El archivo privado no existe o no pertenece a la empresa cliente.');
        }

        const ahora = this.reloj.ahora();
        const evidenciaId = this.generadorId.generar();

        const evidencia = EvidenciaObservacion.crear({
            id: evidenciaId,
            empresaId,
            observacionId: obs.id,
            archivoId: comando.archivoId,
            descripcion: comando.descripcion,
            vinculadoPorCuentaId: contexto.actorId,
            vinculadoEn: ahora,
        });

        obs.adjuntarEvidencia(evidencia);
        await this.repositorioObs.guardar(obs);

        return {
            id: evidencia.id,
            empresaId: evidencia.empresaId,
            observacionId: evidencia.observacionId,
            archivoId: evidencia.archivoId,
            descripcion: evidencia.descripcion,
            vinculadoPorCuentaId: evidencia.vinculadoPorCuentaId,
            vinculadoEn: evidencia.vinculadoEn,
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-008') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para vincular evidencias a observaciones (OBS-UC-008).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
