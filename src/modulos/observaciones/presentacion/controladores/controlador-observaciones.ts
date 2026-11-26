import { Controller, Get, Post, Patch, Param, Query, Body, Res, HttpCode, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, VersionIfMatch, RequierePermiso } from '../../../../comun/presentacion';
import { RegistrarObservacionCasoDeUso } from '../../aplicacion/comandos/registrar-observacion.caso-de-uso';
import { AdjuntarEvidenciaCasoDeUso } from '../../aplicacion/comandos/adjuntar-evidencia.caso-de-uso';
import { CorregirObservacionCasoDeUso } from '../../aplicacion/comandos/corregir-observacion.caso-de-uso';
import { AnularObservacionCasoDeUso } from '../../aplicacion/comandos/anular-observacion.caso-de-uso';
import { ListarObservacionesCasoDeUso } from '../../aplicacion/consultas/listar-observaciones.caso-de-uso';
import { ConsultarObservacionCasoDeUso } from '../../aplicacion/consultas/consultar-observacion.caso-de-uso';
import { RegistrarDetalleSanitarioCasoDeUso } from '../../aplicacion/comandos/registrar-detalle-sanitario.caso-de-uso';
import { VincularSeguimientoSanitarioCasoDeUso } from '../../aplicacion/comandos/vincular-seguimiento-sanitario.caso-de-uso';
import { ListarSeguimientosSanitariosCasoDeUso } from '../../aplicacion/consultas/listar-seguimientos-sanitarios.caso-de-uso';
import { GenerarOrdenLaborDesdeObservacionCasoDeUso } from '../../aplicacion/comandos/generar-orden-labor.caso-de-uso';
import { ResolverObservacionCasoDeUso } from '../../aplicacion/comandos/resolver-observacion.caso-de-uso';
import type {
    ObservacionResumenLectura,
    ObservacionDetalleLectura,
    EvidenciaObservacionLectura,
    SeguimientoSanitarioLectura,
    OrdenLaborGeneradaLectura,
} from '../../aplicacion/modelos-lectura';
import type { RespuestaPaginada } from '../../aplicacion/puertos';
import {
    SolicitudRegistrarObservacionDto,
    SolicitudCorregirObservacionDto,
    SolicitudAnularObservacionDto,
    SolicitudAdjuntarEvidenciaDto,
    ListarObservacionesDto,
    SolicitudRegistrarDetalleSanitarioDto,
    SolicitudVincularSeguimientoSanitarioDto,
    SolicitudGenerarOrdenLaborDto,
    SolicitudResolverObservacionDto,
} from '../dtos';

@Controller('observaciones')
export class ControladorObservaciones {
    constructor(
        private readonly registrarObsCasoDeUso: RegistrarObservacionCasoDeUso,
        private readonly adjuntarEvidenciaCasoDeUso: AdjuntarEvidenciaCasoDeUso,
        private readonly corregirObsCasoDeUso: CorregirObservacionCasoDeUso,
        private readonly anularObsCasoDeUso: AnularObservacionCasoDeUso,
        private readonly listarObsCasoDeUso: ListarObservacionesCasoDeUso,
        private readonly consultarObsCasoDeUso: ConsultarObservacionCasoDeUso,
        private readonly registrarDetalleSanitarioCasoDeUso: RegistrarDetalleSanitarioCasoDeUso,
        private readonly vincularSeguimientoSanitarioCasoDeUso: VincularSeguimientoSanitarioCasoDeUso,
        private readonly listarSeguimientosSanitariosCasoDeUso: ListarSeguimientosSanitariosCasoDeUso,
        private readonly generarOrdenLaborCasoDeUso: GenerarOrdenLaborDesdeObservacionCasoDeUso,
        private readonly resolverObsCasoDeUso: ResolverObservacionCasoDeUso,
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-010')
    async listar(
        @Query() query: ListarObservacionesDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<RespuestaPaginada<ObservacionResumenLectura>> {
        return this.listarObsCasoDeUso.ejecutar(
            {
                tipoObservacionId: query.tipoObservacionId,
                urgencia: query.urgencia,
                estado: query.estado,
                chacraId: query.chacraId,
                loteId: query.loteId,
                implantacionId: query.implantacionId,
                fechaDesde: query.fechaDesde ? new Date(query.fechaDesde) : undefined,
                fechaHasta: query.fechaHasta ? new Date(query.fechaHasta) : undefined,
                limite: query.limite !== undefined ? Number(query.limite) : undefined,
                desplazamiento: query.desplazamiento !== undefined ? Number(query.desplazamiento) : undefined,
            },
            contexto,
        );
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('OBS-UC-006')
    async registrar(
        @Body() dto: SolicitudRegistrarObservacionDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ObservacionDetalleLectura> {
        const resultado = await this.registrarObsCasoDeUso.ejecutar(
            {
                tipoObservacionId: dto.tipoObservacionId,
                nota: dto.nota,
                urgencia: dto.urgencia,
                momentoObservado: new Date(dto.momentoObservado),
                empleadoObservadorId: dto.empleadoObservadorId,
                chacraId: dto.chacraId,
                loteId: dto.loteId,
                implantacionId: dto.implantacionId,
                puntoGeografico: dto.puntoGeografico,
                ubicacionDescripcion: dto.descripcionUbicacion,
                evidencias: dto.evidencias,
            },
            contexto,
        );

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-010')
    async consultar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ObservacionDetalleLectura> {
        const resultado = await this.consultarObsCasoDeUso.ejecutar({ id }, contexto);
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Patch(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-011')
    async corregir(
        @Param('id') id: string,
        @Body() dto: SolicitudCorregirObservacionDto,
        @VersionIfMatch() ifMatchVersion: number | null,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ObservacionDetalleLectura> {
        const resultado = await this.corregirObsCasoDeUso.ejecutar(
            {
                id,
                motivo: dto.motivo,
                nota: dto.nota,
                urgencia: dto.urgencia,
                puntoGeografico: dto.puntoGeografico,
                ubicacionDescripcion: dto.descripcionUbicacion,
                ifMatchVersion: ifMatchVersion ?? undefined,
            },
            contexto,
        );

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/anular')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-011')
    async anular(
        @Param('id') id: string,
        @Body() dto: SolicitudAnularObservacionDto,
        @VersionIfMatch() ifMatchVersion: number | null,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ObservacionDetalleLectura> {
        const resultado = await this.anularObsCasoDeUso.ejecutar(
            {
                id,
                motivo: dto.motivo,
                ifMatchVersion: ifMatchVersion ?? undefined,
            },
            contexto,
        );

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/evidencias')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('OBS-UC-008')
    async adjuntarEvidencia(
        @Param('id') id: string,
        @Body() dto: SolicitudAdjuntarEvidenciaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<EvidenciaObservacionLectura> {
        return this.adjuntarEvidenciaCasoDeUso.ejecutar(
            {
                observacionId: id,
                archivoId: dto.archivoId,
                descripcion: dto.descripcion,
            },
            contexto,
        );
    }

    @Post(':id/sanitaria')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-006')
    async registrarDetalleSanitario(
        @Param('id') id: string,
        @Body() dto: SolicitudRegistrarDetalleSanitarioDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ObservacionDetalleLectura> {
        const resultado = await this.registrarDetalleSanitarioCasoDeUso.ejecutar(
            {
                observacionId: id,
                sintomas: dto.sintomas,
                problemaSanitarioId: dto.problemaSanitarioId,
                severidad: dto.severidad,
                nivelCerteza: dto.nivelCerteza,
                cantidadPlantasAfectadas: dto.cantidadPlantasAfectadas,
                porcentajeAfectado: dto.porcentajeAfectado,
                superficieAfectadaHectareas: dto.superficieAfectadaHectareas,
            },
            contexto,
        );

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/seguimientos')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('OBS-UC-009')
    async vincularSeguimientoSanitario(
        @Param('id') id: string,
        @Body() dto: SolicitudVincularSeguimientoSanitarioDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<SeguimientoSanitarioLectura> {
        return this.vincularSeguimientoSanitarioCasoDeUso.ejecutar(
            {
                observacionId: id,
                evaluacion: dto.evaluacion,
                evolucion: dto.evolucion,
                archivoIds: dto.archivoIds,
            },
            contexto,
        );
    }

    @Get(':id/seguimientos')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-009')
    async listarSeguimientosSanitarios(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<SeguimientoSanitarioLectura[]> {
        return this.listarSeguimientosSanitariosCasoDeUso.ejecutar(id, contexto);
    }

    @Post(':id/generar-orden-labor')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('OBS-UC-012')
    async generarOrdenLabor(
        @Param('id') id: string,
        @Body() dto: SolicitudGenerarOrdenLaborDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<OrdenLaborGeneradaLectura> {
        return this.generarOrdenLaborCasoDeUso.ejecutar(
            {
                observacionId: id,
                tipoLaborId: dto.tipoLaborId,
                descripcion: dto.descripcion,
                fechaTentativaInicio: dto.fechaTentativaInicio,
                campaniaIdSeleccionada: dto.campaniaIdSeleccionada,
            },
            contexto,
        );
    }

    @Post(':id/resolver')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-013')
    async resolver(
        @Param('id') id: string,
        @Body() dto: SolicitudResolverObservacionDto,
        @VersionIfMatch() ifMatchVersion: number | null,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ObservacionDetalleLectura> {
        const resultado = await this.resolverObsCasoDeUso.ejecutar(
            {
                observacionId: id,
                motivo: dto.motivo,
                versionEsperada: ifMatchVersion ?? dto.versionEsperada,
            },
            contexto,
        );

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }
}
