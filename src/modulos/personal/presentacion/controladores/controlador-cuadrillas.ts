import { Controller, Get, Post, Patch, Put, Delete, Param, Query, Body, Res, HttpCode, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud, ResultadoPaginado } from '../../../../comun/aplicacion';
import { ContextoUsuario, VersionIfMatch, IdempotencyKey } from '../../../../comun/presentacion';
import {
    CrearCuadrillaCasoDeUso,
    ModificarCuadrillaCasoDeUso,
    InactivarCuadrillaCasoDeUso,
    ReactivarCuadrillaCasoDeUso,
    IncorporarIntegranteCuadrillaCasoDeUso,
    RetirarIntegranteCuadrillaCasoDeUso,
    DesignarLiderCuadrillaCasoDeUso,
    RetirarLiderCuadrillaCasoDeUso,
    ReasignarResponsableCuadrillaCasoDeUso,
} from '../../aplicacion/comandos';
import {
    ListarCuadrillasCasoDeUso,
    ConsultarCuadrillaCasoDeUso,
    ConsultarComposicionCuadrillaCasoDeUso,
} from '../../aplicacion/consultas';
import type {
    CuadrillaResumenLectura,
    CuadrillaDetalleLectura,
    ComposicionCuadrillaLectura,
} from '../../aplicacion/modelos-lectura';
import {
    CrearCuadrillaDto,
    ModificarCuadrillaDto,
    IncorporarIntegranteCuadrillaDto,
    RetirarIntegranteCuadrillaDto,
    DesignarLiderCuadrillaDto,
    RetirarLiderCuadrillaDto,
    ReasignarResponsableCuadrillaDto,
    ListarCuadrillasDto,
} from '../dtos';

@Controller('cuadrillas')
export class ControladorCuadrillas {
    constructor(
        private readonly crearCuadrillaCasoDeUso: CrearCuadrillaCasoDeUso,
        private readonly modificarCuadrillaCasoDeUso: ModificarCuadrillaCasoDeUso,
        private readonly inactivarCuadrillaCasoDeUso: InactivarCuadrillaCasoDeUso,
        private readonly reactivarCuadrillaCasoDeUso: ReactivarCuadrillaCasoDeUso,
        private readonly incorporarIntegranteCasoDeUso: IncorporarIntegranteCuadrillaCasoDeUso,
        private readonly retirarIntegranteCasoDeUso: RetirarIntegranteCuadrillaCasoDeUso,
        private readonly designarLiderCasoDeUso: DesignarLiderCuadrillaCasoDeUso,
        private readonly retirarLiderCasoDeUso: RetirarLiderCuadrillaCasoDeUso,
        private readonly reasignarResponsableCasoDeUso: ReasignarResponsableCuadrillaCasoDeUso,
        private readonly listarCuadrillasCasoDeUso: ListarCuadrillasCasoDeUso,
        private readonly consultarCuadrillaCasoDeUso: ConsultarCuadrillaCasoDeUso,
        private readonly consultarComposicionCasoDeUso: ConsultarComposicionCuadrillaCasoDeUso,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async crear(
        @Body() dto: CrearCuadrillaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() idempotencyKey?: string,
    ): Promise<CuadrillaResumenLectura> {
        const resultado = await this.crearCuadrillaCasoDeUso.ejecutar(
            { nombre: dto.nombre, claveIdempotencia: idempotencyKey },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    async listar(
        @Query() query: ListarCuadrillasDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ResultadoPaginado<CuadrillaResumenLectura>> {
        return this.listarCuadrillasCasoDeUso.ejecutar(query, contexto);
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    async consultar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<CuadrillaDetalleLectura> {
        const resultado = await this.consultarCuadrillaCasoDeUso.ejecutar(id, contexto);
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Get(':id/composicion')
    @HttpCode(HttpStatus.OK)
    async consultarComposicion(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ComposicionCuadrillaLectura> {
        return this.consultarComposicionCasoDeUso.ejecutar(id, contexto);
    }

    @Patch(':id')
    @HttpCode(HttpStatus.OK)
    async modificar(
        @Param('id') id: string,
        @Body() dto: ModificarCuadrillaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @VersionIfMatch() versionEsperada?: number,
    ): Promise<CuadrillaResumenLectura> {
        const resultado = await this.modificarCuadrillaCasoDeUso.ejecutar({ id, nombre: dto.nombre, versionEsperada }, contexto);
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/inactivar')
    @HttpCode(HttpStatus.OK)
    async inactivar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @VersionIfMatch() versionEsperada?: number,
    ): Promise<CuadrillaResumenLectura> {
        const resultado = await this.inactivarCuadrillaCasoDeUso.ejecutar({ id, versionEsperada }, contexto);
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/reactivar')
    @HttpCode(HttpStatus.OK)
    async reactivar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @VersionIfMatch() versionEsperada?: number,
    ): Promise<CuadrillaResumenLectura> {
        const resultado = await this.reactivarCuadrillaCasoDeUso.ejecutar({ id, versionEsperada }, contexto);
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/integrantes')
    @HttpCode(HttpStatus.OK)
    async incorporarIntegrante(
        @Param('id') id: string,
        @Body() dto: IncorporarIntegranteCuadrillaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @VersionIfMatch() versionEsperada?: number,
    ): Promise<CuadrillaResumenLectura> {
        const resultado = await this.incorporarIntegranteCasoDeUso.ejecutar(
            {
                cuadrillaId: id,
                empleadoId: dto.empleadoId,
                fechaInicio: dto.fechaInicio,
                versionEsperada,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Delete(':id/integrantes/:empleadoId')
    @HttpCode(HttpStatus.OK)
    async retirarIntegrante(
        @Param('id') id: string,
        @Param('empleadoId') empleadoId: string,
        @Body() dto: RetirarIntegranteCuadrillaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @VersionIfMatch() versionEsperada?: number,
    ): Promise<CuadrillaResumenLectura> {
        const resultado = await this.retirarIntegranteCasoDeUso.ejecutar(
            {
                cuadrillaId: id,
                empleadoId,
                fechaFin: dto.fechaFin,
                versionEsperada,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Put(':id/lider')
    @HttpCode(HttpStatus.OK)
    async designarLider(
        @Param('id') id: string,
        @Body() dto: DesignarLiderCuadrillaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @VersionIfMatch() versionEsperada?: number,
    ): Promise<CuadrillaResumenLectura> {
        const resultado = await this.designarLiderCasoDeUso.ejecutar(
            {
                cuadrillaId: id,
                empleadoId: dto.empleadoId,
                fechaInicio: dto.fechaInicio,
                versionEsperada,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Delete(':id/lider')
    @HttpCode(HttpStatus.OK)
    async retirarLider(
        @Param('id') id: string,
        @Body() dto: RetirarLiderCuadrillaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @VersionIfMatch() versionEsperada?: number,
    ): Promise<CuadrillaResumenLectura> {
        const resultado = await this.retirarLiderCasoDeUso.ejecutar(
            {
                cuadrillaId: id,
                fechaFin: dto.fechaFin,
                motivo: dto.motivo,
                versionEsperada,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/responsable')
    @HttpCode(HttpStatus.OK)
    async reasignarResponsable(
        @Param('id') id: string,
        @Body() dto: ReasignarResponsableCuadrillaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @VersionIfMatch() versionEsperada?: number,
    ): Promise<CuadrillaResumenLectura> {
        const resultado = await this.reasignarResponsableCasoDeUso.ejecutar(
            {
                cuadrillaId: id,
                nuevoCapatazEmpleadoId: dto.nuevoCapatazEmpleadoId,
                motivo: dto.motivo,
                versionEsperada,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }
}
