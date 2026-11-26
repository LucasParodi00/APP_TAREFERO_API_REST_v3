import { Controller, Get, Post, Param, Query, Body, HttpCode, HttpStatus, Res } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import { IniciarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/iniciar-ejecucion-labor.caso-uso';
import { RegistrarParticipacionLaborCasoUso } from '../../aplicacion/casos-uso/registrar-participacion-labor.caso-uso';
import { DeclararConsumosYEvidenciasCasoUso } from '../../aplicacion/casos-uso/declarar-consumos-y-evidencias.caso-uso';
import { CambiarEstadoOperativoEjecucionCasoUso } from '../../aplicacion/casos-uso/cambiar-estado-operativo-ejecucion.caso-uso';
import { ConsultarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/consultar-ejecucion-labor.caso-uso';
import {
    ListarEjecucionesLaborCasoUso,
    ResultadoPaginadoEjecucionesLaborDto,
} from '../../aplicacion/casos-uso/listar-ejecuciones-labor.caso-uso';
import { RespuestaEjecucionLaborDto } from '../../aplicacion/dtos/respuesta-ejecucion-labor.dto';
import {
    SolicitudCrearEjecucionLaborHttpDto,
    SolicitudRegistrarParticipacionHttpDto,
    SolicitudDeclararConsumosHttpDto,
    SolicitudPausarEjecucionHttpDto,
    SolicitudFinalizarEjecucionHttpDto,
    SolicitudCancelarEjecucionHttpDto,
    ListarEjecucionesLaborHttpDto,
} from '../dtos';

@Controller('labores/ejecuciones')
export class EjecucionesLaborController {
    constructor(
        private readonly iniciarEjecucionLaborCasoUso: IniciarEjecucionLaborCasoUso,
        private readonly registrarParticipacionLaborCasoUso: RegistrarParticipacionLaborCasoUso,
        private readonly declararConsumosYEvidenciasCasoUso: DeclararConsumosYEvidenciasCasoUso,
        private readonly cambiarEstadoOperativoEjecucionCasoUso: CambiarEstadoOperativoEjecucionCasoUso,
        private readonly consultarEjecucionLaborCasoUso: ConsultarEjecucionLaborCasoUso,
        private readonly listarEjecucionesLaborCasoUso: ListarEjecucionesLaborCasoUso,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('LAB-UC-005')
    async iniciar(
        @Body() dto: SolicitudCrearEjecucionLaborHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.iniciarEjecucionLaborCasoUso.ejecutar(
            {
                ordenLaborId: dto.ordenLaborId,
                tipoLaborId: dto.tipoLaborId,
                campaniaId: dto.campaniaId,
                chacraId: dto.chacraId,
                loteId: dto.loteId,
                implantacionId: dto.implantacionId,
                cicloId: dto.cicloId,
                ubicacionOperativa: dto.ubicacionOperativa,
                inicioReal: dto.inicioReal,
                superficieReal: dto.superficieReal,
                unidadSuperficieId: dto.unidadSuperficieId,
                cantidadReal: dto.cantidadReal,
                unidadCantidadId: dto.unidadCantidadId,
                notas: dto.notas,
                cosechaId: dto.cosechaId,
                participaciones: dto.participaciones,
                consumos: dto.consumos,
                evidencias: dto.evidencias,
            },
            contexto,
        );
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-005')
    async listar(
        @Query() query: ListarEjecucionesLaborHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ResultadoPaginadoEjecucionesLaborDto> {
        return this.listarEjecucionesLaborCasoUso.ejecutar(
            {
                campaniaId: query.campaniaId,
                estado: query.estado,
                chacraId: query.chacraId,
                loteId: query.loteId,
                tipoLaborId: query.tipoLaborId,
                ordenLaborId: query.ordenLaborId,
                limite: query.limite !== undefined ? Number(query.limite) : undefined,
                desplazamiento: query.desplazamiento !== undefined ? Number(query.desplazamiento) : undefined,
            },
            contexto,
        );
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-005')
    async consultar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.consultarEjecucionLaborCasoUso.ejecutar(id, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/participaciones')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-006')
    async registrarParticipaciones(
        @Param('id') id: string,
        @Body() dto: SolicitudRegistrarParticipacionHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.registrarParticipacionLaborCasoUso.ejecutar(id, dto, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/consumos')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-007')
    async declararConsumos(
        @Param('id') id: string,
        @Body() dto: SolicitudDeclararConsumosHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.declararConsumosYEvidenciasCasoUso.ejecutar(id, dto, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/pausar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-008')
    async pausar(
        @Param('id') id: string,
        @Body() dto: SolicitudPausarEjecucionHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.cambiarEstadoOperativoEjecucionCasoUso.pausar(id, dto, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/reanudar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-008')
    async reanudar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.cambiarEstadoOperativoEjecucionCasoUso.reanudar(id, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/finalizar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-008')
    async finalizar(
        @Param('id') id: string,
        @Body() dto: SolicitudFinalizarEjecucionHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.cambiarEstadoOperativoEjecucionCasoUso.finalizar(id, dto, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/cancelar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-008')
    async cancelar(
        @Param('id') id: string,
        @Body() dto: SolicitudCancelarEjecucionHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.cambiarEstadoOperativoEjecucionCasoUso.cancelar(id, dto, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }
}
