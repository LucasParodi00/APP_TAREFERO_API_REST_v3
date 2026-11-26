import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { RELOJ } from '../../../../comun/aplicacion';
import {
    DetalleSanitario,
    SeveridadSanitaria,
    NivelCertezaSanitaria,
    ErrorAccesoDenegado,
    ErrorObservacionNoEncontrada,
    ErrorImplantacionRequerida,
    ErrorProblemaSanitarioInvalido,
    ErrorConfirmacionSanitariaNoAutorizada,
} from '../../dominio';
import type { RepositorioObservaciones, RepositorioProblemasSanitarios } from '../../dominio';
import type { ProveedorContextoProductivoPuerto, ConsultaObservacionesPuerto } from '../puertos';
import {
    TOKEN_REPOSITORIO_OBSERVACIONES,
    TOKEN_REPOSITORIO_PROBLEMAS_SANITARIOS,
    TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO,
    TOKEN_CONSULTA_OBSERVACIONES,
} from '../puertos';
import type { ObservacionDetalleLectura } from '../modelos-lectura';

export interface ComandoRegistrarDetalleSanitario {
    observacionId: string;
    sintomas: string;
    problemaSanitarioId?: string | null;
    severidad?: SeveridadSanitaria | null;
    nivelCerteza: NivelCertezaSanitaria;
    cantidadPlantasAfectadas?: number | null;
    porcentajeAfectado?: number | null;
    superficieAfectadaHectareas?: number | null;
}

@Injectable()
export class RegistrarDetalleSanitarioCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_OBSERVACIONES)
        private readonly repositorioObs: RepositorioObservaciones,
        @Inject(TOKEN_REPOSITORIO_PROBLEMAS_SANITARIOS)
        private readonly repositorioProblemas: RepositorioProblemasSanitarios,
        @Inject(TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO)
        private readonly proveedorContextoProductivo: ProveedorContextoProductivoPuerto,
        @Inject(TOKEN_CONSULTA_OBSERVACIONES)
        private readonly consultaObs: ConsultaObservacionesPuerto,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoRegistrarDetalleSanitario, contexto: ContextoSolicitud): Promise<ObservacionDetalleLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const obs = await this.repositorioObs.obtenerPorId(comando.observacionId, empresaId);
        if (!obs) {
            throw new ErrorObservacionNoEncontrada(comando.observacionId);
        }

        // OBS-BR-012: Una observación sanitaria debe referenciar una Implantación
        if (!obs.implantacionId) {
            throw new ErrorImplantacionRequerida('Una observación sanitaria debe referenciar una implantación específica.');
        }

        // OBS-BR-017: Confirmación sanitaria autorizada
        let confirmadoPorCuentaId: string | null = null;
        if (comando.nivelCerteza === NivelCertezaSanitaria.CAUSA_CONFIRMADA) {
            const puedeConfirmar =
                contexto?.roles?.includes('ADMINISTRADOR') ||
                contexto?.roles?.includes('CAPATAZ') ||
                contexto?.permisos?.includes('OBS-BR-017') ||
                contexto?.permisos?.includes('OBS-UC-007:CONFIRMAR');
            if (!puedeConfirmar) {
                throw new ErrorConfirmacionSanitariaNoAutorizada(
                    'No posee permisos para registrar una causa sanitaria confirmada.',
                );
            }
            confirmadoPorCuentaId = contexto.actorId || 'sistema';
        }

        // OBS-BR-014: Problema sanitario aplicable al cultivo de la implantación
        if (comando.problemaSanitarioId) {
            const problema = await this.repositorioProblemas.obtenerPorId(empresaId, comando.problemaSanitarioId);
            if (!problema) {
                throw new ErrorProblemaSanitarioInvalido('El problema sanitario indicado no existe en la empresa.');
            }
            problema.validarAptoParaUso();

            const cultivoId = await this.proveedorContextoProductivo.obtenerCultivoDeImplantacion(empresaId, obs.implantacionId);
            if (cultivoId && !problema.aplicaACultivo(cultivoId)) {
                throw new ErrorProblemaSanitarioInvalido(
                    `El problema sanitario "${problema.nombre}" no es aplicable al cultivo de la implantación.`,
                );
            }
        }

        const momento = this.reloj.ahora();

        const detalle = DetalleSanitario.crear({
            sintomas: comando.sintomas,
            problemaSanitarioId: comando.problemaSanitarioId,
            severidad: comando.severidad,
            nivelCerteza: comando.nivelCerteza,
            cantidadPlantasAfectadas: comando.cantidadPlantasAfectadas,
            porcentajeAfectado: comando.porcentajeAfectado,
            superficieAfectadaHectareas: comando.superficieAfectadaHectareas,
            confirmadoPorCuentaId,
            confirmadoEn: confirmadoPorCuentaId ? momento : null,
        });

        obs.incorporarDetalleSanitario(detalle, momento);
        await this.repositorioObs.guardar(obs);

        const detalleLectura = await this.consultaObs.consultarPorId(empresaId, obs.id);
        if (detalleLectura) {
            return detalleLectura;
        }

        // Fallback básico en memoria
        return {
            id: obs.id,
            empresaId: obs.empresaId,
            tipoObservacionId: obs.tipoObservacionId,
            tipoObservacionNombre: 'Observación Sanitaria',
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
            evidencias: [],
            historialVersiones: [],
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-007') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para registrar observaciones sanitarias (OBS-UC-007).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
