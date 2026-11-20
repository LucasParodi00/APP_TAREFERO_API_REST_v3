import { Controller, Get, Post, Patch, Param, Body, Res, HttpCode, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, VersionIfMatch } from '../../../../comun/presentacion';
import {
    RegistrarRestriccionCasoDeUso,
    ResultadoRegistrarRestriccion,
    ModificarRestriccionCasoDeUso,
    ResultadoModificarRestriccion,
    AnularRestriccionCasoDeUso,
    ResultadoAnularRestriccion,
    RegistrarIndisponibilidadCasoDeUso,
    ResultadoRegistrarIndisponibilidad,
    ModificarIndisponibilidadCasoDeUso,
    ResultadoModificarIndisponibilidad,
    AnularIndisponibilidadCasoDeUso,
    ResultadoAnularIndisponibilidad,
} from '../../aplicacion/comandos';
import { ConsultarNovedadesEmpleadoCasoDeUso } from '../../aplicacion/consultas';
import type { RestriccionOperativaLectura, IndisponibilidadLectura } from '../../aplicacion/modelos-lectura';
import {
    RegistrarRestriccionDto,
    ModificarRestriccionDto,
    RegistrarIndisponibilidadDto,
    ModificarIndisponibilidadDto,
    AnularNovedadDto,
} from '../dtos';

@Controller('empleados/:empleadoId')
export class ControladorNovedadesPersonal {
    constructor(
        private readonly registrarRestriccionCasoDeUso: RegistrarRestriccionCasoDeUso,
        private readonly modificarRestriccionCasoDeUso: ModificarRestriccionCasoDeUso,
        private readonly anularRestriccionCasoDeUso: AnularRestriccionCasoDeUso,
        private readonly registrarIndisponibilidadCasoDeUso: RegistrarIndisponibilidadCasoDeUso,
        private readonly modificarIndisponibilidadCasoDeUso: ModificarIndisponibilidadCasoDeUso,
        private readonly anularIndisponibilidadCasoDeUso: AnularIndisponibilidadCasoDeUso,
        private readonly consultarNovedadesEmpleadoCasoDeUso: ConsultarNovedadesEmpleadoCasoDeUso,
    ) {}

    @Get('restricciones')
    @HttpCode(HttpStatus.OK)
    async listarRestricciones(
        @Param('empleadoId') empleadoId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<RestriccionOperativaLectura[]> {
        const novedades = await this.consultarNovedadesEmpleadoCasoDeUso.ejecutar(empleadoId, contexto);
        return novedades.restricciones;
    }

    @Post('restricciones')
    @HttpCode(HttpStatus.CREATED)
    async registrarRestriccion(
        @Param('empleadoId') empleadoId: string,
        @Body() dto: RegistrarRestriccionDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ResultadoRegistrarRestriccion> {
        const resultado = await this.registrarRestriccionCasoDeUso.ejecutar(
            {
                empleadoId,
                tipo: dto.tipo,
                inicio: dto.inicio,
                fin: dto.fin,
                mensajeOperativo: dto.mensajeOperativo,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Patch('restricciones/:restriccionId')
    @HttpCode(HttpStatus.OK)
    async modificarRestriccion(
        @Param('empleadoId') empleadoId: string,
        @Param('restriccionId') restriccionId: string,
        @Body() dto: ModificarRestriccionDto,
        @VersionIfMatch() versionEsperada: number,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ResultadoModificarRestriccion> {
        void empleadoId;
        const resultado = await this.modificarRestriccionCasoDeUso.ejecutar(
            {
                id: restriccionId,
                versionEsperada,
                tipo: dto.tipo,
                inicio: dto.inicio,
                fin: dto.fin,
                mensajeOperativo: dto.mensajeOperativo,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post('restricciones/:restriccionId/anular')
    @HttpCode(HttpStatus.OK)
    async anularRestriccion(
        @Param('empleadoId') empleadoId: string,
        @Param('restriccionId') restriccionId: string,
        @Body() dto: AnularNovedadDto,
        @VersionIfMatch() versionEsperada: number,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ResultadoAnularRestriccion> {
        void empleadoId;
        const resultado = await this.anularRestriccionCasoDeUso.ejecutar(
            {
                id: restriccionId,
                versionEsperada,
                motivo: dto.motivo,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Get('indisponibilidades')
    @HttpCode(HttpStatus.OK)
    async listarIndisponibilidades(
        @Param('empleadoId') empleadoId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<IndisponibilidadLectura[]> {
        const novedades = await this.consultarNovedadesEmpleadoCasoDeUso.ejecutar(empleadoId, contexto);
        return novedades.indisponibilidades;
    }

    @Post('indisponibilidades')
    @HttpCode(HttpStatus.CREATED)
    async registrarIndisponibilidad(
        @Param('empleadoId') empleadoId: string,
        @Body() dto: RegistrarIndisponibilidadDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ResultadoRegistrarIndisponibilidad> {
        const resultado = await this.registrarIndisponibilidadCasoDeUso.ejecutar(
            {
                empleadoId,
                tipo: dto.tipo,
                inicio: dto.inicio,
                fin: dto.fin,
                mensajeOperativo: dto.mensajeOperativo,
                archivoId: dto.archivoId,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Patch('indisponibilidades/:indisponibilidadId')
    @HttpCode(HttpStatus.OK)
    async modificarIndisponibilidad(
        @Param('empleadoId') empleadoId: string,
        @Param('indisponibilidadId') indisponibilidadId: string,
        @Body() dto: ModificarIndisponibilidadDto,
        @VersionIfMatch() versionEsperada: number,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ResultadoModificarIndisponibilidad> {
        void empleadoId;
        const resultado = await this.modificarIndisponibilidadCasoDeUso.ejecutar(
            {
                id: indisponibilidadId,
                versionEsperada,
                tipo: dto.tipo,
                inicio: dto.inicio,
                fin: dto.fin,
                mensajeOperativo: dto.mensajeOperativo,
                archivoId: dto.archivoId,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post('indisponibilidades/:indisponibilidadId/anular')
    @HttpCode(HttpStatus.OK)
    async anularIndisponibilidad(
        @Param('empleadoId') empleadoId: string,
        @Param('indisponibilidadId') indisponibilidadId: string,
        @Body() dto: AnularNovedadDto,
        @VersionIfMatch() versionEsperada: number,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ResultadoAnularIndisponibilidad> {
        void empleadoId;
        const resultado = await this.anularIndisponibilidadCasoDeUso.ejecutar(
            {
                id: indisponibilidadId,
                versionEsperada,
                motivo: dto.motivo,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }
}
