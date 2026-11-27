import { Controller, Get, Post, Put, Param, Query, Body, HttpCode, HttpStatus } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import { CrearProblemaSanitarioCasoDeUso } from '../../aplicacion/comandos/crear-problema-sanitario.caso-de-uso';
import { ModificarProblemaSanitarioCasoDeUso } from '../../aplicacion/comandos/modificar-problema-sanitario.caso-de-uso';
import { InactivarProblemaSanitarioCasoDeUso } from '../../aplicacion/comandos/inactivar-problema-sanitario.caso-de-uso';
import { ListarProblemasSanitariosCasoDeUso } from '../../aplicacion/consultas/listar-problemas-sanitarios.caso-de-uso';
import { ConsultarProblemaSanitarioCasoDeUso } from '../../aplicacion/consultas/consultar-problema-sanitario.caso-de-uso';
import type { ProblemaSanitarioLectura } from '../../aplicacion/modelos-lectura';
import type { RespuestaPaginada } from '../../aplicacion/puertos';
import {
    SolicitudCrearProblemaSanitarioDto,
    SolicitudModificarProblemaSanitarioDto,
    ListarProblemasSanitariosDto,
} from '../dtos';

@Controller('problemas-sanitarios')
export class ControladorProblemasSanitarios {
    constructor(
        private readonly crearProblemaCasoDeUso: CrearProblemaSanitarioCasoDeUso,
        private readonly modificarProblemaCasoDeUso: ModificarProblemaSanitarioCasoDeUso,
        private readonly inactivarProblemaCasoDeUso: InactivarProblemaSanitarioCasoDeUso,
        private readonly listarProblemasCasoDeUso: ListarProblemasSanitariosCasoDeUso,
        private readonly consultarProblemaCasoDeUso: ConsultarProblemaSanitarioCasoDeUso,
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-007')
    async listar(
        @Query() query: ListarProblemasSanitariosDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<RespuestaPaginada<ProblemaSanitarioLectura>> {
        return this.listarProblemasCasoDeUso.ejecutar(
            {
                cultivoId: query.cultivoId,
                estado: query.estado as any,
                limite: query.limite !== undefined ? Number(query.limite) : undefined,
                desplazamiento: query.desplazamiento !== undefined ? Number(query.desplazamiento) : undefined,
            },
            contexto,
        );
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('OBS-UC-007')
    async crear(
        @Body() dto: SolicitudCrearProblemaSanitarioDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ProblemaSanitarioLectura> {
        return this.crearProblemaCasoDeUso.ejecutar(
            {
                nombre: dto.nombre,
                descripcion: dto.descripcion,
                cultivoIds: dto.cultivoIds,
            },
            contexto,
        );
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-007')
    async consultar(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud): Promise<ProblemaSanitarioLectura> {
        return this.consultarProblemaCasoDeUso.ejecutar(id, contexto);
    }

    @Put(':id')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-007')
    async modificar(
        @Param('id') id: string,
        @Body() dto: SolicitudModificarProblemaSanitarioDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ProblemaSanitarioLectura> {
        return this.modificarProblemaCasoDeUso.ejecutar(
            {
                id,
                nombre: dto.nombre,
                descripcion: dto.descripcion,
                cultivoIds: dto.cultivoIds,
            },
            contexto,
        );
    }

    @Post(':id/inactivar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('OBS-UC-007')
    async inactivar(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud): Promise<ProblemaSanitarioLectura> {
        return this.inactivarProblemaCasoDeUso.ejecutar(id, contexto);
    }
}
