import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import { TipoObservacion, ClasificacionTipoObservacion, ErrorAccesoDenegado, ErrorTipoObservacionInvalido } from '../../dominio';
import type { RepositorioTiposObservacion } from '../../dominio';
import { TOKEN_REPOSITORIO_TIPOS_OBSERVACION } from '../puertos';
import type { TipoObservacionLectura } from '../modelos-lectura';

export interface ComandoCrearTipoObservacion {
    nombre: string;
    descripcion?: string | null;
    clasificacion?: ClasificacionTipoObservacion;
}

@Injectable()
export class CrearTipoObservacionCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_TIPOS_OBSERVACION)
        private readonly repositorio: RepositorioTiposObservacion,
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorId: GeneradorIdentificadores,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoCrearTipoObservacion, contexto: ContextoSolicitud): Promise<TipoObservacionLectura> {
        this.verificarPermiso(contexto);

        const empresaId = contexto.empresaId!;
        const nombreLimpio = comando.nombre?.trim();

        const existente = await this.repositorio.buscarPorNombre(nombreLimpio, empresaId);
        if (existente) {
            throw new ErrorTipoObservacionInvalido(
                `Ya existe un tipo de observación con el nombre "${nombreLimpio}" en esta empresa.`,
            );
        }

        const id = this.generadorId.generar();
        const ahora = this.reloj.ahora();

        const tipo = TipoObservacion.crear({
            id,
            empresaId,
            nombre: comando.nombre,
            descripcion: comando.descripcion,
            clasificacion: comando.clasificacion,
            creadoEn: ahora,
        });

        await this.repositorio.guardar(tipo);

        return {
            id: tipo.id,
            empresaId: tipo.empresaId,
            nombre: tipo.nombre,
            descripcion: tipo.descripcion,
            clasificacion: tipo.clasificacion,
            estado: tipo.estado,
            creadoEn: tipo.creadoEn,
            actualizadoEn: tipo.actualizadoEn,
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto?.permisos?.includes('OBS-UC-001') || contexto?.roles?.includes('ADMINISTRADOR');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para administrar tipos de observación (OBS-UC-001).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
