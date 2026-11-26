import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    SolicitudRegistrarHechoProductivoDto,
    SolicitudCorregirHechoProductivoDto,
    SolicitudAnularHechoProductivoDto,
    ConsultaListarHechosProductivosDto,
    ConsultaHechosLiquidacionDto,
} from '../dtos/hechos-productivos.dtos';
import { RegistrarHechoProductivoCasoUso } from '../../aplicacion/casos-uso/registrar-hecho-productivo.caso-uso';
import { ConfirmarHechoProductivoCasoUso } from '../../aplicacion/casos-uso/confirmar-hecho-productivo.caso-uso';
import { CorregirHechoProductivoCasoUso } from '../../aplicacion/casos-uso/corregir-hecho-productivo.caso-uso';
import { AnularHechoProductivoCasoUso } from '../../aplicacion/casos-uso/anular-hecho-productivo.caso-uso';
import { ConsultarHechosProductivosCasoUso } from '../../aplicacion/casos-uso/consultar-hechos-productivos.caso-uso';
import { ProveerHechosConfirmadosLiquidacionServicio } from '../../aplicacion/servicios/proveer-hechos-confirmados-liquidacion.servicio';

@Controller('cosechas/hechos-productivos')
export class HechosProductivosControlador {
    constructor(
        private readonly registrarHechoCasoUso: RegistrarHechoProductivoCasoUso,
        private readonly confirmarHechoCasoUso: ConfirmarHechoProductivoCasoUso,
        private readonly corregirHechoCasoUso: CorregirHechoProductivoCasoUso,
        private readonly anularHechoCasoUso: AnularHechoProductivoCasoUso,
        private readonly consultarHechosCasoUso: ConsultarHechosProductivosCasoUso,
        private readonly proveedorLiquidacion: ProveerHechosConfirmadosLiquidacionServicio,
    ) {}

    @Get()
    @RequierePermiso('COS-UC-001')
    async listar(@Query() query: ConsultaListarHechosProductivosDto, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultarHechosCasoUso.listarPaginado({
            empresaId: contexto.empresaId!,
            empleadoId: query.empleadoId,
            origenCosechaProduccionId: query.origenCosechaProduccionId,
            estadoConfirmacion: query.estadoConfirmacion,
            limite: Number(query.limite ?? 20),
            desplazamiento: Number(query.desplazamiento ?? 0),
        });
    }

    @Get('confirmados-liquidacion')
    @RequierePermiso('COS-UC-003')
    async consultarHechosLiquidacion(
        @Query() query: ConsultaHechosLiquidacionDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ) {
        const elementos = await this.proveedorLiquidacion.obtenerHechosConfirmadosParaLiquidacion({
            empresaId: contexto.empresaId!,
            empleadoId: query.empleadoId,
            origenCosechaProduccionId: query.origenCosechaProduccionId,
            periodo: query.periodo,
        });

        return {
            elementos,
            total: elementos.length,
        };
    }

    @Get(':id')
    @RequierePermiso('COS-UC-001')
    async obtenerPorId(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultarHechosCasoUso.obtenerPorId(id, contexto.empresaId!);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('COS-UC-001')
    async registrar(@Body() dto: SolicitudRegistrarHechoProductivoDto, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.registrarHechoCasoUso.ejecutar({
            empresaId: contexto.empresaId!,
            empleadoId: dto.empleadoId,
            origenCosechaProduccionId: dto.origenCosechaProduccionId,
            cantidad: dto.cantidad,
            unidadId: dto.unidadId,
        });
    }

    @Post(':id/confirmar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('COS-UC-001')
    async confirmar(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.confirmarHechoCasoUso.ejecutar({
            id,
            empresaId: contexto.empresaId!,
            actorCuentaId: contexto.actorId,
        });
    }

    @Post(':id/corregir')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('COS-UC-002')
    async corregir(
        @Param('id') id: string,
        @Body() dto: SolicitudCorregirHechoProductivoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ) {
        return this.corregirHechoCasoUso.ejecutar({
            id,
            empresaId: contexto.empresaId!,
            nuevaCantidad: dto.nuevaCantidad,
            nuevaUnidadId: dto.nuevaUnidadId,
            actorCuentaId: contexto.actorId,
            motivo: dto.motivo,
        });
    }

    @Post(':id/anular')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('COS-UC-002')
    async anular(
        @Param('id') id: string,
        @Body() dto: SolicitudAnularHechoProductivoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ) {
        return this.anularHechoCasoUso.ejecutar({
            id,
            empresaId: contexto.empresaId!,
            actorCuentaId: contexto.actorId,
            motivo: dto.motivo,
        });
    }
}
