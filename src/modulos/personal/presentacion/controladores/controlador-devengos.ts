import { Controller, Get, Post, Param, Body, Res, HttpCode, HttpStatus, Inject } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, IdempotencyKey } from '../../../../comun/presentacion';
import { CalcularDevengoBrutoCasoDeUso, RecalcularDevengoBrutoCasoDeUso } from '../../aplicacion/comandos';
import type { ConsultaDevengosPuerto } from '../../aplicacion/puertos/consulta-devengos.puerto';
import { CONSULTA_DEVENGOS } from '../../aplicacion/puertos/consulta-devengos.puerto';
import { CalcularDevengoBrutoDto } from '../dtos';

@Controller('devengos')
export class ControladorDevengos {
    constructor(
        private readonly calcularDevengoBrutoCasoDeUso: CalcularDevengoBrutoCasoDeUso,
        private readonly recalcularDevengoBrutoCasoDeUso: RecalcularDevengoBrutoCasoDeUso,
        @Inject(CONSULTA_DEVENGOS)
        private readonly consultaDevengos: ConsultaDevengosPuerto,
    ) {}

    @Post('empleados/:empleadoId/calcular')
    @HttpCode(HttpStatus.CREATED)
    async calcular(
        @Param('empleadoId') empleadoId: string,
        @Body() dto: CalcularDevengoBrutoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() idempotencyKey?: string,
    ) {
        return this.calcularDevengoBrutoCasoDeUso.ejecutar(
            {
                empleadoId,
                periodo: dto.periodo,
                claveIdempotencia: idempotencyKey,
            },
            contexto,
        );
    }

    @Post(':id/recalcular')
    @HttpCode(HttpStatus.OK)
    async recalcular(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() idempotencyKey?: string,
    ) {
        return this.recalcularDevengoBrutoCasoDeUso.ejecutar(
            {
                devengoId: id,
                claveIdempotencia: idempotencyKey,
            },
            contexto,
        );
    }

    @Get('empleados/:empleadoId')
    async listarPorEmpleado(@Param('empleadoId') empleadoId: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultaDevengos.listarPorEmpleado(contexto.empresaId!, empleadoId);
    }

    @Get(':id')
    async obtenerPorId(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultaDevengos.obtenerPorId(contexto.empresaId!, id);
    }
}
