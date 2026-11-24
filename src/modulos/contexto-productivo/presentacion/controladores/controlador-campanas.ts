import { Controller, Get, Post, Param, Query, Body, HttpCode, HttpStatus } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import {
    PrepararCampanaCasoDeUso,
    ActivarCampanaCasoDeUso,
    AmpliarAlcanceCampanaCasoDeUso,
    CerrarCampanaCasoDeUso,
    ReabrirCampanaCasoDeUso,
} from '../../aplicacion/comandos';
import { ConsultarCampanaCasoDeUso, ListarCampanasCasoDeUso } from '../../aplicacion/consultas';
import type { CampanaDetalleLectura } from '../../aplicacion/modelos-lectura';
import { PrepararCampanaDto, AmpliarAlcanceCampanaDto, CerrarCampanaDto, ReabrirCampanaDto, ListarCampanasDto } from '../dtos';

@Controller('campanas')
export class ControladorCampanas {
    constructor(
        private readonly prepararCampanaCasoDeUso: PrepararCampanaCasoDeUso,
        private readonly activarCampanaCasoDeUso: ActivarCampanaCasoDeUso,
        private readonly ampliarAlcanceCampanaCasoDeUso: AmpliarAlcanceCampanaCasoDeUso,
        private readonly cerrarCampanaCasoDeUso: CerrarCampanaCasoDeUso,
        private readonly reabrirCampanaCasoDeUso: ReabrirCampanaCasoDeUso,
        private readonly consultarCampanaCasoDeUso: ConsultarCampanaCasoDeUso,
        private readonly listarCampanasCasoDeUso: ListarCampanasCasoDeUso,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('CUL-UC-005')
    async prepararCampana(
        @Body() dto: PrepararCampanaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<CampanaDetalleLectura> {
        return this.prepararCampanaCasoDeUso.ejecutar(
            {
                nombre: dto.nombre,
                fechaInicio: dto.fechaInicio,
                fechaFinTentativa: dto.fechaFinTentativa,
                alcances: dto.alcances,
            },
            contexto,
        ) as unknown as Promise<CampanaDetalleLectura>;
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-010')
    async listarCampanas(@Query() query: ListarCampanasDto, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.listarCampanasCasoDeUso.ejecutar(query, contexto);
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-010')
    async consultarCampana(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<CampanaDetalleLectura> {
        return this.consultarCampanaCasoDeUso.ejecutar(id, contexto);
    }

    @Post(':id/activar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-006')
    async activarCampana(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<CampanaDetalleLectura> {
        return this.activarCampanaCasoDeUso.ejecutar(
            {
                campanaId: id,
            },
            contexto,
        ) as unknown as Promise<CampanaDetalleLectura>;
    }

    @Post(':id/ampliar-alcance')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-007')
    async ampliarAlcance(
        @Param('id') id: string,
        @Body() dto: AmpliarAlcanceCampanaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<CampanaDetalleLectura> {
        return this.ampliarAlcanceCampanaCasoDeUso.ejecutar(
            {
                campanaId: id,
                loteId: dto.loteId,
                implantacionId: dto.implantacionId,
                fechaAmpliacion: dto.fechaAmpliacion,
            },
            contexto,
        ) as unknown as Promise<CampanaDetalleLectura>;
    }

    @Post(':id/cerrar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-009')
    async cerrarCampana(
        @Param('id') id: string,
        @Body() dto: CerrarCampanaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<CampanaDetalleLectura> {
        return this.cerrarCampanaCasoDeUso.ejecutar(
            {
                campanaId: id,
                fechaCierre: dto.fechaCierre,
            },
            contexto,
        ) as unknown as Promise<CampanaDetalleLectura>;
    }

    @Post(':id/reabrir')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-009')
    async reabrirCampana(
        @Param('id') id: string,
        @Body() dto: ReabrirCampanaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<CampanaDetalleLectura> {
        return this.reabrirCampanaCasoDeUso.ejecutar(
            {
                campanaId: id,
                motivo: dto.motivo,
            },
            contexto,
        ) as unknown as Promise<CampanaDetalleLectura>;
    }
}
