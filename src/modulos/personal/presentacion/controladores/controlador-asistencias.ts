import { Controller, Get, Post, Patch, Put, Param, Query, Body, Res, HttpCode, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, IdempotencyKey } from '../../../../comun/presentacion';
import {
    RegistrarAsistenciaCasoDeUso,
    ConfirmarAsistenciaCasoDeUso,
    CorregirAsistenciaCasoDeUso,
} from '../../aplicacion/comandos';
import type { ConsultaAsistenciasPuerto } from '../../aplicacion/puertos/consulta-asistencias.puerto';
import { CONSULTA_ASISTENCIAS } from '../../aplicacion/puertos/consulta-asistencias.puerto';
import { Inject } from '@nestjs/common';
import { RegistrarAsistenciaDto, CorregirAsistenciaDto } from '../dtos';

@Controller('asistencias')
export class ControladorAsistencias {
    constructor(
        private readonly registrarCasoDeUso: RegistrarAsistenciaCasoDeUso,
        private readonly confirmarCasoDeUso: ConfirmarAsistenciaCasoDeUso,
        private readonly corregirCasoDeUso: CorregirAsistenciaCasoDeUso,
        @Inject(CONSULTA_ASISTENCIAS)
        private readonly consultaAsistencias: ConsultaAsistenciasPuerto,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async registrar(
        @Body() dto: RegistrarAsistenciaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() idempotencyKey?: string,
    ) {
        return this.registrarCasoDeUso.ejecutar({ ...dto, claveIdempotencia: idempotencyKey }, contexto);
    }

    @Patch(':id/confirmar')
    async confirmar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() idempotencyKey?: string,
    ) {
        return this.confirmarCasoDeUso.ejecutar({ asistenciaId: id, claveIdempotencia: idempotencyKey }, contexto);
    }

    @Put(':id/corregir')
    async corregir(
        @Param('id') id: string,
        @Body() dto: CorregirAsistenciaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() idempotencyKey?: string,
    ) {
        return this.corregirCasoDeUso.ejecutar(
            {
                asistenciaId: id,
                nuevoResultado: dto.nuevoResultado,
                nuevosIntervalos: dto.nuevosIntervalos,
                motivo: dto.motivo,
                claveIdempotencia: idempotencyKey,
            },
            contexto,
        );
    }

    @Get()
    async listar(
        @Query('empleadoId') empleadoId: string | undefined,
        @Query('fechaDesde') fechaDesde: string | undefined,
        @Query('fechaHasta') fechaHasta: string | undefined,
        @Query('estado') estado: string | undefined,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ) {
        return this.consultaAsistencias.listar({
            empresaId: contexto.empresaId!,
            empleadoId,
            fechaDesde,
            fechaHasta,
            estado,
        });
    }

    @Get(':id')
    async obtenerPorId(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultaAsistencias.obtenerPorId(contexto.empresaId!, id);
    }

    @Get(':id/historial')
    async obtenerHistorial(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultaAsistencias.obtenerHistorial(contexto.empresaId!, id);
    }
}
