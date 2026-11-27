import { Controller, Get, Post, Patch, Param, Query, Body, HttpCode, HttpStatus, Res } from '@nestjs/common';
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
import { ConfirmarEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/confirmar-ejecucion-labor.caso-uso';
import { PrepararCorreccionEjecucionCasoUso } from '../../aplicacion/casos-uso/preparar-correccion-ejecucion.caso-uso';
import { ModificarVersionEnPreparacionCasoUso } from '../../aplicacion/casos-uso/modificar-version-en-preparacion.caso-uso';
import { ConfirmarCorreccionEjecucionCasoUso } from '../../aplicacion/casos-uso/confirmar-correccion-ejecucion.caso-uso';
import { AnularEjecucionLaborCasoUso } from '../../aplicacion/casos-uso/anular-ejecucion-labor.caso-uso';
import { RespuestaEjecucionLaborDto } from '../../aplicacion/dtos/respuesta-ejecucion-labor.dto';
import {
    SolicitudCrearEjecucionLaborHttpDto,
    SolicitudRegistrarParticipacionHttpDto,
    SolicitudDeclararConsumosHttpDto,
    SolicitudPausarEjecucionHttpDto,
    SolicitudFinalizarEjecucionHttpDto,
    SolicitudCancelarEjecucionHttpDto,
    ListarEjecucionesLaborHttpDto,
    SolicitudPrepararCorreccionHttpDto,
    SolicitudModificarVersionHttpDto,
    SolicitudAnularEjecucionHttpDto,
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
        private readonly confirmarEjecucionLaborCasoUso: ConfirmarEjecucionLaborCasoUso,
        private readonly prepararCorreccionEjecucionCasoUso: PrepararCorreccionEjecucionCasoUso,
        private readonly modificarVersionEnPreparacionCasoUso: ModificarVersionEnPreparacionCasoUso,
        private readonly confirmarCorreccionEjecucionCasoUso: ConfirmarCorreccionEjecucionCasoUso,
        private readonly anularEjecucionLaborCasoUso: AnularEjecucionLaborCasoUso,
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

    @Post(':id/confirmar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-009')
    async confirmar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.confirmarEjecucionLaborCasoUso.ejecutar(id, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/preparar-correccion')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-010')
    async prepararCorreccion(
        @Param('id') id: string,
        @Body() dto: SolicitudPrepararCorreccionHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.prepararCorreccionEjecucionCasoUso.ejecutar(id, dto, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Patch(':id/versiones-en-preparacion')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-010')
    async modificarVersionEnPreparacion(
        @Param('id') id: string,
        @Body() dto: SolicitudModificarVersionHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.modificarVersionEnPreparacionCasoUso.ejecutar(
            id,
            {
                notas: dto.notas,
                superficieReal: dto.superficieReal,
                unidadSuperficieId: dto.unidadSuperficieId,
                cantidadReal: dto.cantidadReal,
                unidadCantidadId: dto.unidadCantidadId,
                participaciones: dto.participaciones?.map((p) => ({
                    empleadoId: p.empleadoId,
                    cuadrillaId: p.cuadrillaId,
                    porcentajeOperativo: p.porcentajeOperativo,
                    cantidadIndividual: p.cantidadIndividual,
                    unidadMedidaId: p.unidadMedidaId,
                    intervalos:
                        p.intervalos?.map((i) => ({
                            inicio: i.inicio,
                            fin: i.fin,
                        })) ?? [],
                })),
                consumos: dto.consumos?.map((c) => ({
                    articuloId: c.articuloId,
                    almacenId: c.almacenId,
                    partidaId: c.partidaId,
                    cantidad: c.cantidad,
                    unidadId: c.unidadId,
                })),
            },
            contexto,
        );
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/confirmar-correccion')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-010')
    async confirmarCorreccion(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.confirmarCorreccionEjecucionCasoUso.ejecutar(id, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/anular')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-010')
    async anular(
        @Param('id') id: string,
        @Body() dto: SolicitudAnularEjecucionHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaEjecucionLaborDto> {
        const resultado = await this.anularEjecucionLaborCasoUso.ejecutar(id, { motivoAnulacion: dto.motivoAnulacion }, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }
}
