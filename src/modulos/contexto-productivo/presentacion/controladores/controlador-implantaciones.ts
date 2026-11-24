import { Controller, Get, Post, Param, Query, Body, HttpCode, HttpStatus } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import { RegistrarImplantacionCasoDeUso, FinalizarImplantacionCasoDeUso } from '../../aplicacion/comandos';
import { ConsultarImplantacionCasoDeUso, ListarImplantacionesCasoDeUso } from '../../aplicacion/consultas';
import type { ImplantacionLectura } from '../../aplicacion/modelos-lectura';
import { RegistrarImplantacionDto, FinalizarImplantacionDto, ListarImplantacionesDto } from '../dtos';

@Controller('implantaciones')
export class ControladorImplantaciones {
    constructor(
        private readonly registrarImplantacionCasoDeUso: RegistrarImplantacionCasoDeUso,
        private readonly finalizarImplantacionCasoDeUso: FinalizarImplantacionCasoDeUso,
        private readonly consultarImplantacionCasoDeUso: ConsultarImplantacionCasoDeUso,
        private readonly listarImplantacionesCasoDeUso: ListarImplantacionesCasoDeUso,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('CUL-UC-003')
    async registrarImplantacion(
        @Body() dto: RegistrarImplantacionDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ImplantacionLectura> {
        return this.registrarImplantacionCasoDeUso.ejecutar({
            contexto,
            loteId: dto.loteId,
            cultivoId: dto.cultivoId,
            variedadId: dto.variedadId,
            superficieHectareas: dto.superficieHectareas,
            sector: dto.sector,
            fechaImplantacion: dto.fechaImplantacion,
        });
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-010')
    async listarImplantaciones(@Query() query: ListarImplantacionesDto, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.listarImplantacionesCasoDeUso.ejecutar({
            contexto,
            filtros: query,
        });
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-010')
    async consultarImplantacion(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ImplantacionLectura> {
        return this.consultarImplantacionCasoDeUso.ejecutar({
            contexto,
            implantacionId: id,
        });
    }

    @Post(':id/finalizar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-004')
    async finalizarImplantacion(
        @Param('id') id: string,
        @Body() dto: FinalizarImplantacionDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ImplantacionLectura> {
        return this.finalizarImplantacionCasoDeUso.ejecutar({
            contexto,
            implantacionId: id,
            fechaFinalizacion: dto.fechaFinalizacion,
            motivo: dto.motivo,
        });
    }
}
