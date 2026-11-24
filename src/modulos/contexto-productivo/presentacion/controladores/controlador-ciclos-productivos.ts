import { Controller, Get, Post, Param, Body, HttpCode, HttpStatus } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import { FinalizarCicloProductivoCasoDeUso } from '../../aplicacion/comandos';
import { ConsultarCicloProductivoCasoDeUso } from '../../aplicacion/consultas';
import type { CicloProductivoLectura } from '../../aplicacion/modelos-lectura';
import { FinalizarCicloProductivoDto } from '../dtos';

@Controller('ciclos-productivos')
export class ControladorCiclosProductivos {
    constructor(
        private readonly consultarCicloProductivoCasoDeUso: ConsultarCicloProductivoCasoDeUso,
        private readonly finalizarCicloProductivoCasoDeUso: FinalizarCicloProductivoCasoDeUso,
    ) {}

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-010')
    async consultarCicloProductivo(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<CicloProductivoLectura> {
        return this.consultarCicloProductivoCasoDeUso.ejecutar(id, contexto);
    }

    @Post(':id/finalizar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-008')
    async finalizarCicloProductivo(
        @Param('id') id: string,
        @Body() dto: FinalizarCicloProductivoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<CicloProductivoLectura> {
        return this.finalizarCicloProductivoCasoDeUso.ejecutar(
            {
                cicloId: id,
                fechaFin: dto.fechaFin,
                motivo: dto.motivo,
            },
            contexto,
        ) as unknown as Promise<CicloProductivoLectura>;
    }
}
