import { Controller, Get, Post, Put, Param, Query, Body, HttpCode, HttpStatus } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import { CrearTipoObservacionCasoDeUso } from '../../aplicacion/comandos/crear-tipo-observacion.caso-de-uso';
import { ModificarTipoObservacionCasoDeUso } from '../../aplicacion/comandos/modificar-tipo-observacion.caso-de-uso';
import { InactivarTipoObservacionCasoDeUso } from '../../aplicacion/comandos/inactivar-tipo-observacion.caso-de-uso';
import { ListarTiposObservacionCasoDeUso } from '../../aplicacion/consultas/listar-tipos-observacion.caso-de-uso';
import { ConsultarTipoObservacionCasoDeUso } from '../../aplicacion/consultas/consultar-tipo-observacion.caso-de-uso';
import type { TipoObservacionLectura } from '../../aplicacion/modelos-lectura';
import type { RespuestaPaginada } from '../../aplicacion/puertos';
import { SolicitudCrearTipoObservacionDto, SolicitudModificarTipoObservacionDto, ListarTiposObservacionDto } from '../dtos';

@Controller('tipos-observacion')
export class ControladorTiposObservacion {
    constructor(
        private readonly crearTipoCasoDeUso: CrearTipoObservacionCasoDeUso,
        private readonly modificarTipoCasoDeUso: ModificarTipoObservacionCasoDeUso,
        private readonly inactivarTipoCasoDeUso: InactivarTipoObservacionCasoDeUso,
        private readonly listarTiposCasoDeUso: ListarTiposObservacionCasoDeUso,
        private readonly consultarTipoCasoDeUso: ConsultarTipoObservacionCasoDeUso,
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-001')
    async listar(
        @Query() query: ListarTiposObservacionDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<RespuestaPaginada<TipoObservacionLectura>> {
        return this.listarTiposCasoDeUso.ejecutar(
            {
                estado: query.estado,
                limite: query.limite !== undefined ? Number(query.limite) : undefined,
                desplazamiento: query.desplazamiento !== undefined ? Number(query.desplazamiento) : undefined,
            },
            contexto,
        );
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('OBS-UC-001')
    async crear(
        @Body() dto: SolicitudCrearTipoObservacionDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<TipoObservacionLectura> {
        return this.crearTipoCasoDeUso.ejecutar(
            {
                nombre: dto.nombre,
                descripcion: dto.descripcion,
            },
            contexto,
        );
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-001')
    async consultar(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud): Promise<TipoObservacionLectura> {
        return this.consultarTipoCasoDeUso.ejecutar({ id }, contexto);
    }

    @Put(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-001')
    async modificar(
        @Param('id') id: string,
        @Body() dto: SolicitudModificarTipoObservacionDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<TipoObservacionLectura> {
        return this.modificarTipoCasoDeUso.ejecutar(
            {
                id,
                nombre: dto.nombre,
                descripcion: dto.descripcion,
            },
            contexto,
        );
    }

    @Post(':id/inactivar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-001')
    async inactivar(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud): Promise<TipoObservacionLectura> {
        return this.inactivarTipoCasoDeUso.ejecutar({ id }, contexto);
    }
}
