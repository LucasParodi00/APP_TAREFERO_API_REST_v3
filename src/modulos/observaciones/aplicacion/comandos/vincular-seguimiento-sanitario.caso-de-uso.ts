import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import {
    SeguimientoSanitario,
    EvolucionSanitaria,
    ErrorAccesoDenegado,
    ErrorObservacionNoEncontrada,
    ErrorEvidenciaInvalida,
} from '../../dominio';
import type { RepositorioObservaciones } from '../../dominio';
import type { ServicioArchivosObservacionesPuerto } from '../puertos';
import { TOKEN_REPOSITORIO_OBSERVACIONES, TOKEN_SERVICIO_ARCHIVOS_OBSERVACIONES } from '../puertos';
import type { SeguimientoSanitarioLectura } from '../modelos-lectura';

export interface ComandoVincularSeguimientoSanitario {
    observacionId: string;
    evaluacion: string;
    evolucion: EvolucionSanitaria;
    archivoIds?: string[];
}

@Injectable()
export class VincularSeguimientoSanitarioCasoDeUso {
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

    async ejecutar(
        comando: ComandoVincularSeguimientoSanitario,
        contexto: ContextoSolicitud,
    ): Promise<SeguimientoSanitarioLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const obs = await this.repositorioObs.obtenerPorId(comando.observacionId, empresaId);
        if (!obs) {
            throw new ErrorObservacionNoEncontrada(comando.observacionId);
        }

        // OBS-BR-013: Valida pertenencia de cada evidencia privada
        if (comando.archivoIds && comando.archivoIds.length > 0) {
            for (const archivoId of comando.archivoIds) {
                const valido = await this.servicioArchivos.validarArchivoPerteneceAEmpresa(empresaId, archivoId);
                if (!valido) {
                    throw new ErrorEvidenciaInvalida(`El archivo de evidencia "${archivoId}" no pertenece a la empresa cliente.`);
                }
            }
        }

        const id = this.generadorId.generar();
        const momento = this.reloj.ahora();
        const cuentaId = contexto.actorId || 'sistema';

        // OBS-BR-018: Seguimiento sanitario inmutable sin mutar el hallazgo original
        const seguimiento = SeguimientoSanitario.crear({
            id,
            observacionId: obs.id,
            fechaHora: momento,
            evaluacion: comando.evaluacion,
            evolucion: comando.evolucion,
            registradoPorCuentaId: cuentaId,
            archivoIds: comando.archivoIds,
            creadoEn: momento,
        });

        obs.agregarSeguimientoSanitario(seguimiento, momento);
        await this.repositorioObs.guardar(obs);

        return {
            id: seguimiento.id,
            observacionId: seguimiento.observacionId,
            fechaHora: seguimiento.fechaHora,
            evaluacion: seguimiento.evaluacion,
            evolucion: seguimiento.evolucion,
            registradoPorCuentaId: seguimiento.registradoPorCuentaId,
            archivoIds: [...seguimiento.archivoIds],
            creadoEn: seguimiento.creadoEn,
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-009') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para registrar seguimientos sanitarios (OBS-UC-009).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
