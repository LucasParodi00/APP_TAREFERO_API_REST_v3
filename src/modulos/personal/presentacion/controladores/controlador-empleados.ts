import { Controller, Get, Post, Patch, Param, Query, Body, Res, HttpCode, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud, ResultadoPaginado } from '../../../../comun/aplicacion';
import { ContextoUsuario, VersionIfMatch, IdempotencyKey } from '../../../../comun/presentacion';
import {
    RegistrarEmpleadoCasoDeUso,
    ModificarEmpleadoCasoDeUso,
    InactivarEmpleadoCasoDeUso,
    ReactivarEmpleadoCasoDeUso,
    HabilitarAccesoEmpleadoCasoDeUso,
    RevocarAccesoEmpleadoCasoDeUso,
} from '../../aplicacion/comandos';
import { ConsultarEmpleadoCasoDeUso, ListarEmpleadosCasoDeUso } from '../../aplicacion/consultas';
import type { EmpleadoDetalleLectura, EmpleadoResumenLectura } from '../../aplicacion/modelos-lectura';
import {
    RegistrarEmpleadoDto,
    ModificarEmpleadoDto,
    ListarEmpleadosDto,
    InactivarEmpleadoDto,
    ReactivarEmpleadoDto,
    HabilitarAccesoEmpleadoDto,
} from '../dtos';

@Controller('empleados')
export class ControladorEmpleados {
    constructor(
        private readonly registrarEmpleadoCasoDeUso: RegistrarEmpleadoCasoDeUso,
        private readonly modificarEmpleadoCasoDeUso: ModificarEmpleadoCasoDeUso,
        private readonly inactivarEmpleadoCasoDeUso: InactivarEmpleadoCasoDeUso,
        private readonly reactivarEmpleadoCasoDeUso: ReactivarEmpleadoCasoDeUso,
        private readonly habilitarAccesoEmpleadoCasoDeUso: HabilitarAccesoEmpleadoCasoDeUso,
        private readonly revocarAccesoEmpleadoCasoDeUso: RevocarAccesoEmpleadoCasoDeUso,
        private readonly consultarEmpleadoCasoDeUso: ConsultarEmpleadoCasoDeUso,
        private readonly listarEmpleadosCasoDeUso: ListarEmpleadosCasoDeUso,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async registrar(
        @Body() dto: RegistrarEmpleadoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() _idempotencyKey?: string,
    ): Promise<EmpleadoResumenLectura> {
        void _idempotencyKey;
        const resultado = await this.registrarEmpleadoCasoDeUso.ejecutar(dto, contexto);
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    async consultar(
        @Param('id') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<EmpleadoDetalleLectura> {
        const resultado = await this.consultarEmpleadoCasoDeUso.ejecutar(id, contexto);
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    async listar(
        @Query() query: ListarEmpleadosDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ResultadoPaginado<EmpleadoResumenLectura>> {
        return this.listarEmpleadosCasoDeUso.ejecutar(
            {
                limite: query.limite !== undefined ? Number(query.limite) : undefined,
                desplazamiento: query.desplazamiento !== undefined ? Number(query.desplazamiento) : undefined,
                estado: query.estado,
                terminoBusqueda: query.terminoBusqueda,
            },
            contexto,
        );
    }

    @Patch(':id')
    @HttpCode(HttpStatus.OK)
    async modificar(
        @Param('id') id: string,
        @Body() dto: ModificarEmpleadoDto,
        @VersionIfMatch() versionEsperada: number,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<EmpleadoResumenLectura> {
        const resultado = await this.modificarEmpleadoCasoDeUso.ejecutar(
            {
                id,
                versionEsperada,
                ...dto,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/inactivar')
    @HttpCode(HttpStatus.OK)
    async inactivar(
        @Param('id') id: string,
        @Body() dto: InactivarEmpleadoDto,
        @VersionIfMatch() versionEsperada: number,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<EmpleadoResumenLectura> {
        const resultado = await this.inactivarEmpleadoCasoDeUso.ejecutar(
            {
                id,
                versionEsperada,
                fechaFin: dto.fechaFin,
                motivoFin: dto.motivoFin,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/reactivar')
    @HttpCode(HttpStatus.OK)
    async reactivar(
        @Param('id') id: string,
        @Body() dto: ReactivarEmpleadoDto,
        @VersionIfMatch() versionEsperada: number,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<EmpleadoResumenLectura> {
        const resultado = await this.reactivarEmpleadoCasoDeUso.ejecutar(
            {
                id,
                versionEsperada,
                fechaInicio: dto.fechaReingreso,
            },
            contexto,
        );
        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post(':id/acceso/habilitar')
    @HttpCode(HttpStatus.CREATED)
    async habilitarAcceso(
        @Param('id') id: string,
        @Body() dto: HabilitarAccesoEmpleadoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<{ empleadoId: string; cuentaEmpresaId: string; estado: string }> {
        const res = await this.habilitarAccesoEmpleadoCasoDeUso.ejecutar(
            {
                id,
                rol: dto.roles[0] || 'EMPLEADO',
                correo: dto.correoAcceso,
            },
            contexto,
        );

        return {
            empleadoId: id,
            cuentaEmpresaId: res.cuentaId,
            estado: 'ACTIVA',
        };
    }

    @Post(':id/acceso/revocar')
    @HttpCode(HttpStatus.OK)
    async revocarAcceso(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud): Promise<void> {
        await this.revocarAccesoEmpleadoCasoDeUso.ejecutar(id, contexto);
    }
}
