import { Controller, Get, Post, Patch, Param, Body, Res, HttpCode, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, VersionIfMatch, RequierePermiso } from '../../../../comun/presentacion';
import { IniciarHistorialFenologicoCasoDeUso } from '../../aplicacion/comandos/iniciar-historial-fenologico.caso-de-uso';
import { RegistrarTransicionFenologicaCasoDeUso } from '../../aplicacion/comandos/registrar-transicion-fenologica.caso-de-uso';
import { CorregirHistorialFenologicoCasoDeUso } from '../../aplicacion/comandos/corregir-historial-fenologico.caso-de-uso';
import { ConsultarEvolucionFenologicaCasoDeUso } from '../../aplicacion/consultas/consultar-evolucion-fenologica.caso-de-uso';
import type { EvolucionFenologicaLectura, PeriodoFenologicoLectura } from '../../aplicacion/modelos-lectura';
import {
    SolicitudIniciarHistorialFenologicoDto,
    SolicitudTransicionFenologicaDto,
    SolicitudCorregirPeriodoFenologicoDto,
} from '../dtos';

@Controller('implantaciones/:implantacionId/fenologia')
export class ControladorFenologico {
    constructor(
        private readonly iniciarHistorialCasoDeUso: IniciarHistorialFenologicoCasoDeUso,
        private readonly registrarTransicionCasoDeUso: RegistrarTransicionFenologicaCasoDeUso,
        private readonly corregirHistorialCasoDeUso: CorregirHistorialFenologicoCasoDeUso,
        private readonly consultarEvolucionCasoDeUso: ConsultarEvolucionFenologicaCasoDeUso,
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-005')
    async consultarEvolucion(
        @Param('implantacionId') implantacionId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<EvolucionFenologicaLectura> {
        return this.consultarEvolucionCasoDeUso.ejecutar(implantacionId, contexto);
    }

    @Post('iniciar')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('OBS-UC-002')
    async iniciar(
        @Param('implantacionId') implantacionId: string,
        @Body() dto: SolicitudIniciarHistorialFenologicoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<PeriodoFenologicoLectura> {
        const resultado = await this.iniciarHistorialCasoDeUso.ejecutar(
            {
                implantacionId,
                estadoFenologicoId: dto.estadoFenologicoId,
                fechaInicio: dto.fechaInicio,
                nota: dto.nota,
                evaluacion: dto.evaluacion,
            },
            contexto,
        );

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post('transicion')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('OBS-UC-003')
    async transicion(
        @Param('implantacionId') implantacionId: string,
        @Body() dto: SolicitudTransicionFenologicaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<PeriodoFenologicoLectura> {
        const resultado = await this.registrarTransicionCasoDeUso.ejecutar(
            {
                implantacionId,
                nuevoEstadoFenologicoId: dto.nuevoEstadoFenologicoId,
                fechaTransicion: dto.fechaTransicion,
                nota: dto.nota,
                evaluacion: dto.evaluacion,
            },
            contexto,
        );

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Patch(':periodoId')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-004')
    async corregir(
        @Param('implantacionId') _implantacionId: string,
        @Param('periodoId') periodoId: string,
        @Body() dto: SolicitudCorregirPeriodoFenologicoDto,
        @VersionIfMatch() ifMatchVersion: number | null,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<PeriodoFenologicoLectura> {
        const resultado = await this.corregirHistorialCasoDeUso.ejecutar(
            {
                periodoId,
                motivo: dto.motivo,
                estadoFenologicoId: dto.estadoFenologicoId,
                fechaInicio: dto.fechaInicio,
                fechaFin: dto.fechaFin,
                nota: dto.nota,
                evaluacion: dto.evaluacion,
                versionEsperada: ifMatchVersion ?? dto.versionEsperada ?? 1,
            },
            contexto,
        );

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }
}
