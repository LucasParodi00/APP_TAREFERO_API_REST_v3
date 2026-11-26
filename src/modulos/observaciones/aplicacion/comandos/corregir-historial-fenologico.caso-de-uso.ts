import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { RELOJ } from '../../../../comun/aplicacion';
import {
    EvaluacionFenologica,
    ErrorAccesoDenegado,
    ErrorPeriodoFenologicoNoEncontrado,
    ErrorEstadoFenologicoInvalido,
} from '../../dominio';
import type { RepositorioPeriodosFenologicos } from '../../dominio';
import type { ProveedorContextoProductivoPuerto } from '../puertos';
import { TOKEN_REPOSITORIO_PERIODOS_FENOLOGICOS, TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO } from '../puertos';
import type { PeriodoFenologicoLectura } from '../modelos-lectura';

export interface ComandoCorregirHistorialFenologico {
    periodoId: string;
    motivo: string;
    estadoFenologicoId?: string;
    fechaInicio?: string;
    fechaFin?: string | null;
    nota?: string | null;
    evaluacion?: EvaluacionFenologica | null;
    versionEsperada: number;
}

@Injectable()
export class CorregirHistorialFenologicoCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_PERIODOS_FENOLOGICOS)
        private readonly repositorioPeriodos: RepositorioPeriodosFenologicos,
        @Inject(TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO)
        private readonly proveedorContextoProductivo: ProveedorContextoProductivoPuerto,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoCorregirHistorialFenologico, contexto: ContextoSolicitud): Promise<PeriodoFenologicoLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const periodo = await this.repositorioPeriodos.obtenerPorId(empresaId, comando.periodoId);
        if (!periodo) {
            throw new ErrorPeriodoFenologicoNoEncontrado(comando.periodoId);
        }

        let nombreEstado: string | undefined;
        if (comando.estadoFenologicoId && comando.estadoFenologicoId !== periodo.estadoFenologicoId) {
            const validacion = await this.proveedorContextoProductivo.validarEstadoFenologico(
                empresaId,
                comando.estadoFenologicoId,
                periodo.implantacionId,
            );
            if (!validacion.valido) {
                throw new ErrorEstadoFenologicoInvalido(
                    'El nuevo estado fenológico no es aplicable al cultivo de la implantación.',
                );
            }
            nombreEstado = validacion.nombre;
        }

        const momento = this.reloj.ahora();
        const actorId = contexto.actorId || 'sistema';

        // OBS-BR-005: Corrección fenológica versionada
        periodo.corregir({
            estadoFenologicoId: comando.estadoFenologicoId,
            fechaInicio: comando.fechaInicio,
            fechaFin: comando.fechaFin,
            nota: comando.nota,
            evaluacion: comando.evaluacion,
            motivo: comando.motivo,
            modificadoPorCuentaId: actorId,
            versionEsperada: comando.versionEsperada,
            momento,
        });

        await this.repositorioPeriodos.guardar(periodo);

        if (!nombreEstado) {
            const res = await this.proveedorContextoProductivo.obtenerNombreEstadoFenologico(
                empresaId,
                periodo.estadoFenologicoId,
            );
            nombreEstado = res || undefined;
        }

        return {
            id: periodo.id,
            implantacionId: periodo.implantacionId,
            estadoFenologicoId: periodo.estadoFenologicoId,
            estadoFenologicoNombre: nombreEstado,
            fechaInicio: periodo.fechaInicio,
            fechaFin: periodo.fechaFin,
            nota: periodo.nota,
            evaluacion: periodo.evaluacion,
            version: periodo.version,
            esVigente: periodo.esVigente(),
            creadoEn: periodo.creadoEn,
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto?.permisos?.includes('OBS-UC-004') || contexto?.roles?.includes('ADMINISTRADOR');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado(
                'Solo un administrador autorizado puede corregir el historial fenológico (OBS-UC-004).',
            );
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
