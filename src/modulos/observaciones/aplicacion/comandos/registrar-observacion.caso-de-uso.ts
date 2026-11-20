import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import {
    Observacion,
    PuntoGeografico,
    UrgenciaObservacion,
    EvidenciaObservacion,
    ErrorAccesoDenegado,
    ErrorCatalogoInactivo,
    ErrorTipoObservacionInvalido,
    ErrorUbicacionInconsistente,
    ErrorEvidenciaInvalida,
} from '../../dominio';
import type { RepositorioObservaciones, RepositorioTiposObservacion } from '../../dominio';
import type {
    ServicioTerritorioObservacionesPuerto,
    ServicioArchivosObservacionesPuerto,
    VerificadorEmpleadoObservadorPuerto,
} from '../puertos';
import {
    TOKEN_REPOSITORIO_OBSERVACIONES,
    TOKEN_REPOSITORIO_TIPOS_OBSERVACION,
    TOKEN_SERVICIO_TERRITORIO_OBSERVACIONES,
    TOKEN_SERVICIO_ARCHIVOS_OBSERVACIONES,
    TOKEN_VERIFICADOR_EMPLEADO_OBSERVACIONES,
} from '../puertos';
import type { ObservacionDetalleLectura } from '../modelos-lectura';

export interface EvidenciaInicialComando {
    archivoId: string;
    descripcion?: string | null;
}

export interface ComandoRegistrarObservacion {
    tipoObservacionId: string;
    nota: string;
    urgencia: UrgenciaObservacion;
    momentoObservado: Date;
    empleadoObservadorId?: string | null;
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    puntoGeografico?: { latitud: number; longitud: number } | null;
    ubicacionDescripcion?: string | null;
    evidencias?: EvidenciaInicialComando[];
}

@Injectable()
export class RegistrarObservacionCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_OBSERVACIONES)
        private readonly repositorioObs: RepositorioObservaciones,
        @Inject(TOKEN_REPOSITORIO_TIPOS_OBSERVACION)
        private readonly repositorioTipos: RepositorioTiposObservacion,
        @Inject(TOKEN_SERVICIO_TERRITORIO_OBSERVACIONES)
        private readonly servicioTerritorio: ServicioTerritorioObservacionesPuerto,
        @Inject(TOKEN_SERVICIO_ARCHIVOS_OBSERVACIONES)
        private readonly servicioArchivos: ServicioArchivosObservacionesPuerto,
        @Inject(TOKEN_VERIFICADOR_EMPLEADO_OBSERVACIONES)
        private readonly verificadorEmpleado: VerificadorEmpleadoObservadorPuerto,
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorId: GeneradorIdentificadores,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoRegistrarObservacion, contexto: ContextoSolicitud): Promise<ObservacionDetalleLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const tipo = await this.repositorioTipos.obtenerPorId(comando.tipoObservacionId, empresaId);
        if (!tipo) {
            throw new ErrorTipoObservacionInvalido('El tipo de observación no existe para esta empresa.');
        }
        if (!tipo.estaActivo()) {
            throw new ErrorCatalogoInactivo('El tipo de observación se encuentra inactivo.');
        }

        if (comando.chacraId) {
            const chacraValida = await this.servicioTerritorio.validarChacraPerteneceAEmpresa(empresaId, comando.chacraId);
            if (!chacraValida) {
                throw new ErrorUbicacionInconsistente('La chacra indicada no pertenece a la empresa cliente.');
            }
        }

        if (comando.loteId) {
            if (comando.chacraId) {
                const loteEnChacra = await this.servicioTerritorio.validarLotePerteneceAChacra(
                    empresaId,
                    comando.chacraId,
                    comando.loteId,
                );
                if (!loteEnChacra) {
                    throw new ErrorUbicacionInconsistente('El lote no pertenece a la chacra informada.');
                }
            } else {
                const loteEnEmpresa = await this.servicioTerritorio.validarLotePerteneceAEmpresa(empresaId, comando.loteId);
                if (!loteEnEmpresa) {
                    throw new ErrorUbicacionInconsistente('El lote indicado no pertenece a la empresa.');
                }
            }
        }

        if (comando.empleadoObservadorId) {
            const empleadoActivo = await this.verificadorEmpleado.verificarEmpleadoActivo(
                empresaId,
                comando.empleadoObservadorId,
            );
            if (!empleadoActivo) {
                throw new ErrorUbicacionInconsistente('El empleado observador no es válido o está inactivo.');
            }
        }

        const ahora = this.reloj.ahora();
        const obsId = this.generadorId.generar();

        const punto = comando.puntoGeografico
            ? PuntoGeografico.crear(comando.puntoGeografico.latitud, comando.puntoGeografico.longitud)
            : null;

        const observacion = Observacion.registrar({
            id: obsId,
            empresaId,
            tipoObservacionId: comando.tipoObservacionId,
            nota: comando.nota,
            urgencia: comando.urgencia,
            observadoEn: comando.momentoObservado,
            registradoPorCuentaId: contexto.actorId,
            chacraId: comando.chacraId,
            loteId: comando.loteId,
            implantacionId: comando.implantacionId,
            puntoGeografico: punto,
            ubicacionDescripcion: comando.ubicacionDescripcion,
            observadoPorEmpleadoId: comando.empleadoObservadorId,
            creadoEn: ahora,
        });

        if (comando.evidencias && comando.evidencias.length > 0) {
            for (const evDto of comando.evidencias) {
                const archivoValido = await this.servicioArchivos.validarArchivoPerteneceAEmpresa(empresaId, evDto.archivoId);
                if (!archivoValido) {
                    throw new ErrorEvidenciaInvalida('Uno o más archivos de evidencia no pertenecen a la empresa.');
                }

                const evId = this.generadorId.generar();
                const evidencia = EvidenciaObservacion.crear({
                    id: evId,
                    empresaId,
                    observacionId: obsId,
                    archivoId: evDto.archivoId,
                    descripcion: evDto.descripcion,
                    vinculadoPorCuentaId: contexto.actorId,
                    vinculadoEn: ahora,
                });
                observacion.adjuntarEvidencia(evidencia);
            }
        }

        await this.repositorioObs.guardar(observacion);

        return this.mapearALectura(observacion, tipo.nombre);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-006') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para registrar observaciones (OBS-UC-006).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }

    private mapearALectura(obs: Observacion, tipoNombre: string): ObservacionDetalleLectura {
        return {
            id: obs.id,
            empresaId: obs.empresaId,
            tipoObservacionId: obs.tipoObservacionId,
            tipoObservacionNombre: tipoNombre,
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
}
