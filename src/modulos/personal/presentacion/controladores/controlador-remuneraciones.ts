import { Controller, Get, Post, Put, Param, Body, Res, HttpCode, HttpStatus, Inject } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, IdempotencyKey } from '../../../../comun/presentacion';
import { ConfigurarModalidadBaseCasoDeUso, ConfigurarTarifaVariableCasoDeUso } from '../../aplicacion/comandos';
import type { ConsultaRemuneracionesPuerto } from '../../aplicacion/puertos/consulta-remuneraciones.puerto';
import { CONSULTA_REMUNERACIONES } from '../../aplicacion/puertos/consulta-remuneraciones.puerto';
import { ConfigurarModalidadBaseDto, ConfigurarTarifaVariableDto } from '../dtos';

@Controller('remuneraciones')
export class ControladorRemuneraciones {
    constructor(
        private readonly configurarModalidadBaseCasoDeUso: ConfigurarModalidadBaseCasoDeUso,
        private readonly configurarTarifaVariableCasoDeUso: ConfigurarTarifaVariableCasoDeUso,
        @Inject(CONSULTA_REMUNERACIONES)
        private readonly consultaRemuneraciones: ConsultaRemuneracionesPuerto,
    ) {}

    @Put('empleados/:empleadoId/base')
    async configurarModalidadBase(
        @Param('empleadoId') empleadoId: string,
        @Body() dto: ConfigurarModalidadBaseDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() idempotencyKey?: string,
    ) {
        return this.configurarModalidadBaseCasoDeUso.ejecutar(
            {
                empleadoId,
                modalidad: dto.modalidad,
                montoBase: dto.montoBase,
                claveIdempotencia: idempotencyKey,
            },
            contexto,
        );
    }

    @Get('empleados/:empleadoId/base')
    async obtenerConfiguracionBase(@Param('empleadoId') empleadoId: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultaRemuneraciones.obtenerConfiguracionEmpleado(contexto.empresaId!, empleadoId);
    }

    @Post('tarifas')
    @HttpCode(HttpStatus.CREATED)
    async configurarTarifa(
        @Body() dto: ConfigurarTarifaVariableDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() idempotencyKey?: string,
    ) {
        return this.configurarTarifaVariableCasoDeUso.ejecutar({ ...dto, claveIdempotencia: idempotencyKey }, contexto);
    }

    @Get('tarifas')
    async listarTarifas(@ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultaRemuneraciones.listarTarifas(contexto.empresaId!);
    }

    @Get('tarifas/:id')
    async obtenerTarifaPorId(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultaRemuneraciones.obtenerTarifaPorId(contexto.empresaId!, id);
    }
}
