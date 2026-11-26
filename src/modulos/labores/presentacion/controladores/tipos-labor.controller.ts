import { Controller, Get, Post, Put, Param, Query, Body, HttpCode, HttpStatus, Res } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import { CrearTipoLaborCasoUso } from '../../aplicacion/casos-uso/crear-tipo-labor.caso-uso';
import { ModificarTipoLaborCasoUso } from '../../aplicacion/casos-uso/modificar-tipo-labor.caso-uso';
import { InactivarTipoLaborCasoUso } from '../../aplicacion/casos-uso/inactivar-tipo-labor.caso-uso';
import { ActivarTipoLaborCasoUso } from '../../aplicacion/casos-uso/activar-tipo-labor.caso-uso';
import { ObtenerTipoLaborPorIdCasoUso } from '../../aplicacion/casos-uso/obtener-tipo-labor-por-id.caso-uso';
import { ListarTiposLaborCasoUso, ResultadoListarTiposLaborDto } from '../../aplicacion/casos-uso/listar-tipos-labor.caso-uso';
import { RespuestaTipoLaborDto } from '../../aplicacion/dtos/respuesta-tipo-labor.dto';
import { SolicitudCrearTipoLaborHttpDto, SolicitudModificarTipoLaborHttpDto, ListarTiposLaborHttpDto } from '../dtos';

@Controller('labores/tipos-labor')
export class TiposLaborController {
    constructor(
        private readonly crearTipoLaborCasoUso: CrearTipoLaborCasoUso,
        private readonly modificarTipoLaborCasoUso: ModificarTipoLaborCasoUso,
        private readonly inactivarTipoLaborCasoUso: InactivarTipoLaborCasoUso,
        private readonly activarTipoLaborCasoUso: ActivarTipoLaborCasoUso,
        private readonly obtenerTipoLaborPorIdCasoUso: ObtenerTipoLaborPorIdCasoUso,
        private readonly listarTiposLaborCasoUso: ListarTiposLaborCasoUso,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('LAB-UC-001')
    async crear(
        @Body() dto: SolicitudCrearTipoLaborHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaTipoLaborDto> {
        const resultado = await this.crearTipoLaborCasoUso.ejecutar(
            {
                codigo: dto.codigo,
                nombre: dto.nombre,
                descripcion: dto.descripcion,
                contextosRequeridos: dto.contextosRequeridos,
                magnitudes: (dto.magnitudes || []).map((m) => ({
                    tipoMagnitud: m.magnitud,
                    unidadId: m.unidadId,
                    requeridaParaConfirmar: m.requeridaParaConfirmar,
                    permiteAtribucionIndividual: m.permiteAtribucionIndividual,
                })),
            },
            contexto,
        );
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-001')
    async listar(
        @Query() query: ListarTiposLaborHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ResultadoListarTiposLaborDto> {
        return this.listarTiposLaborCasoUso.ejecutar(
            {
                estado: query.estado,
                limite: query.limite !== undefined ? Number(query.limite) : undefined,
                desplazamiento: query.desplazamiento !== undefined ? Number(query.desplazamiento) : undefined,
            },
            contexto,
        );
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-001')
    async obtenerPorId(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaTipoLaborDto> {
        const resultado = await this.obtenerTipoLaborPorIdCasoUso.ejecutar(id, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Put(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-001')
    async modificar(
        @Param('id') id: string,
        @Body() dto: SolicitudModificarTipoLaborHttpDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaTipoLaborDto> {
        const resultado = await this.modificarTipoLaborCasoUso.ejecutar(
            id,
            {
                nombre: dto.nombre,
                descripcion: dto.descripcion,
                contextosRequeridos: dto.contextosRequeridos,
                magnitudes: (dto.magnitudes || []).map((m) => ({
                    tipoMagnitud: m.magnitud,
                    unidadId: m.unidadId,
                    requeridaParaConfirmar: m.requeridaParaConfirmar,
                    permiteAtribucionIndividual: m.permiteAtribucionIndividual,
                })),
            },
            contexto,
        );
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/inactivar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-001')
    async inactivar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaTipoLaborDto> {
        const resultado = await this.inactivarTipoLaborCasoUso.ejecutar(id, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/activar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('LAB-UC-001')
    async activar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<RespuestaTipoLaborDto> {
        const resultado = await this.activarTipoLaborCasoUso.ejecutar(id, contexto);
        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }
}
