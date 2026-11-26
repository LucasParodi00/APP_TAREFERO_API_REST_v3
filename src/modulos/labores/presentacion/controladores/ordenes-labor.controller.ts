import { Controller, Get, Post, Patch, Param, Query, Body, HttpCode, HttpStatus, Res } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import { CrearOrdenLaborCasoUso } from '../../aplicacion/casos-uso/crear-orden-labor.caso-uso';
import { PlanificarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/planificar-orden-labor.caso-uso';
import { ModificarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/modificar-orden-labor.caso-uso';
import { CompletarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/completar-orden-labor.caso-uso';
import { CancelarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/cancelar-orden-labor.caso-uso';
import { ConsultarOrdenLaborCasoUso } from '../../aplicacion/casos-uso/consultar-orden-labor.caso-uso';
import {
    ListarOrdenesLaborCasoUso,
    ResultadoPaginadoOrdenesLaborDto,
} from '../../aplicacion/casos-uso/listar-ordenes-labor.caso-uso';
import { RespuestaOrdenLaborDto } from '../../aplicacion/dtos/respuesta-orden-labor.dto';
import {
    SolicitudCrearOrdenLaborHttpDto,
    SolicitudModificarOrdenLaborHttpDto,
    SolicitudCancelarOrdenLaborHttpDto,
    ListarOrdenesLaborHttpDto,
} from '../dtos';

@Controller('labores/ordenes')
export class OrdenesLaborController {
    constructor(
        private readonly crearOrdenLaborCasoUso: CrearOrdenLaborCasoUso,
        private readonly planificarOrdenLaborCasoUso: PlanificarOrdenLaborCasoUso,
        private readonly modificarOrdenLaborCasoUso: ModificarOrdenLaborCasoUso,
        private readonly completarOrdenLaborCasoUso: CompletarOrdenLaborCasoUso,
        private readonly cancelarOrdenLaborCasoUso: CancelarOrdenLaborCasoUso,
        private readonly consultarOrdenLaborCasoUso: ConsultarOrdenLaborCasoUso,
        private readonly listarOrdenesLaborCasoUso: ListarOrdenesLaborCasoUso,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('LAB-UC-003')
    async crear(
        @Body() dto: SolicitudCrearOrdenLaborHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaOrdenLaborDto> {
        const resultado = await this.crearOrdenLaborCasoUso.ejecutar(
            {
                campaniaId: dto.campaniaId,
                tipoLaborId: dto.tipoLaborId,
                chacraId: dto.chacraId,
                loteId: dto.loteId,
                implantacionId: dto.implantacionId,
                cicloId: dto.cicloId,
                ubicacionOperativa: dto.ubicacionOperativa,
                inicioPrevisto: dto.inicioPrevisto,
                finPrevisto: dto.finPrevisto,
                superficieEstimadaHectareas: dto.superficieEstimadaHectareas,
                cantidadEstimada: dto.cantidadEstimada,
                unidadMedidaId: dto.unidadMedidaId,
                notas: dto.notas,
                observacionOrigenId: dto.observacionOrigenId,
                prioridad: dto.prioridad,
                motivoAjustePrioridad: dto.motivoAjustePrioridad,
                asignaciones: dto.asignaciones,
                evidencias: dto.evidencias,
                planificarInmediatamente: dto.planificarInmediatamente,
            },
            contexto,
        );
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-003')
    async listar(
        @Query() query: ListarOrdenesLaborHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ResultadoPaginadoOrdenesLaborDto> {
        return this.listarOrdenesLaborCasoUso.ejecutar(
            {
                campaniaId: query.campaniaId,
                estado: query.estado,
                chacraId: query.chacraId,
                loteId: query.loteId,
                tipoLaborId: query.tipoLaborId,
                limite: query.limite !== undefined ? Number(query.limite) : undefined,
                desplazamiento: query.desplazamiento !== undefined ? Number(query.desplazamiento) : undefined,
            },
            contexto,
        );
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-003')
    async consultar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaOrdenLaborDto> {
        const resultado = await this.consultarOrdenLaborCasoUso.ejecutar(id, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Patch(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-004')
    async modificar(
        @Param('id') id: string,
        @Body() dto: SolicitudModificarOrdenLaborHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaOrdenLaborDto> {
        const resultado = await this.modificarOrdenLaborCasoUso.ejecutar(
            id,
            {
                chacraId: dto.chacraId,
                loteId: dto.loteId,
                implantacionId: dto.implantacionId,
                cicloId: dto.cicloId,
                ubicacionOperativa: dto.ubicacionOperativa,
                inicioPrevisto: dto.inicioPrevisto,
                finPrevisto: dto.finPrevisto,
                superficieEstimadaHectareas: dto.superficieEstimadaHectareas,
                cantidadEstimada: dto.cantidadEstimada,
                unidadMedidaId: dto.unidadMedidaId,
                notas: dto.notas,
                prioridad: dto.prioridad,
                motivoAjustePrioridad: dto.motivoAjustePrioridad,
                asignaciones: dto.asignaciones,
                evidencias: dto.evidencias,
            },
            contexto,
        );
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/planificar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-003')
    async planificar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaOrdenLaborDto> {
        const resultado = await this.planificarOrdenLaborCasoUso.ejecutar(id, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/completar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-004')
    async completar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaOrdenLaborDto> {
        const resultado = await this.completarOrdenLaborCasoUso.ejecutar(id, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/cancelar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-004')
    async cancelar(
        @Param('id') id: string,
        @Body() dto: SolicitudCancelarOrdenLaborHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaOrdenLaborDto> {
        const resultado = await this.cancelarOrdenLaborCasoUso.ejecutar(
            id,
            { motivoCancelacion: dto.motivoCancelacion },
            contexto,
        );
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }
}
