import { Controller, Get, Post, Put, Param, Query, Body, HttpCode, HttpStatus, NotFoundException, Inject } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import {
    CrearEstadoFenologicoCasoDeUso,
    ModificarEstadoFenologicoCasoDeUso,
    ReordenarEstadosFenologicosCasoDeUso,
    InactivarEstadoFenologicoCasoDeUso,
} from '../../aplicacion/comandos';
import { ListarEstadosFenologicosCasoDeUso } from '../../aplicacion/consultas';
import {
    TOKEN_CONSULTA_ESTADOS_FENOLOGICOS,
} from '../../aplicacion/consultas/consulta-estados-fenologicos.puerto';
import type {
    ConsultaEstadosFenologicos,
} from '../../aplicacion/consultas/consulta-estados-fenologicos.puerto';
import type { EstadoFenologicoLectura } from '../../aplicacion/modelos-lectura';
import { CrearEstadoFenologicoDto, ModificarEstadoFenologicoDto, ReordenarEstadosDto, ListarEstadosDto } from '../dtos';

@Controller()
export class ControladorEstadosFenologicos {
    constructor(
        private readonly crearEstadoCasoDeUso: CrearEstadoFenologicoCasoDeUso,
        private readonly modificarEstadoCasoDeUso: ModificarEstadoFenologicoCasoDeUso,
        private readonly reordenarEstadosCasoDeUso: ReordenarEstadosFenologicosCasoDeUso,
        private readonly inactivarEstadoCasoDeUso: InactivarEstadoFenologicoCasoDeUso,
        private readonly listarEstadosCasoDeUso: ListarEstadosFenologicosCasoDeUso,
        @Inject(TOKEN_CONSULTA_ESTADOS_FENOLOGICOS) private readonly consultaEstados: ConsultaEstadosFenologicos,
    ) {}

    @Post('cultivos/:cultivoId/estados-fenologicos')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('CUL-UC-013')
    async crearEstado(
        @Param('cultivoId') cultivoId: string,
        @Body() dto: CrearEstadoFenologicoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<EstadoFenologicoLectura> {
        return this.crearEstadoCasoDeUso.ejecutar({
            contexto,
            empresaId: contexto.empresaId ?? '',
            cultivoId,
            codigo: dto.codigo,
            nombre: dto.nombre,
            descripcion: dto.descripcion,
            orden: dto.orden,
        });
    }

    @Get('cultivos/:cultivoId/estados-fenologicos')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-013')
    async listarEstados(
        @Param('cultivoId') cultivoId: string,
        @Query() query: ListarEstadosDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<EstadoFenologicoLectura[]> {
        return this.listarEstadosCasoDeUso.ejecutar({
            contexto,
            empresaId: contexto.empresaId ?? '',
            cultivoId,
            soloActivos: query.soloActivos,
        });
    }

    @Put('cultivos/:cultivoId/estados-fenologicos/reordenar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-013')
    async reordenarEstados(
        @Param('cultivoId') cultivoId: string,
        @Body() dto: ReordenarEstadosDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<EstadoFenologicoLectura[]> {
        return this.reordenarEstadosCasoDeUso.ejecutar({
            contexto,
            empresaId: contexto.empresaId ?? '',
            cultivoId,
            items: dto.orden.map((item) => ({ id: item.id, nuevoOrden: item.orden })),
        });
    }

    @Get('estados-fenologicos/:estadoFenologicoId')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-013')
    async consultarEstado(
        @Param('estadoFenologicoId') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<EstadoFenologicoLectura> {
        const estado = await this.consultaEstados.consultarPorId(contexto.empresaId ?? '', id);
        if (!estado) {
            throw new NotFoundException(`Estado fenológico con id "${id}" no encontrado.`);
        }
        return estado;
    }

    @Put('estados-fenologicos/:estadoFenologicoId')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-013')
    async modificarEstado(
        @Param('estadoFenologicoId') id: string,
        @Body() dto: ModificarEstadoFenologicoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<EstadoFenologicoLectura> {
        return this.modificarEstadoCasoDeUso.ejecutar({
            contexto,
            id,
            nombre: dto.nombre,
            descripcion: dto.descripcion,
        });
    }

    @Post('estados-fenologicos/:estadoFenologicoId/inactivar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-013')
    async inactivarEstado(
        @Param('estadoFenologicoId') id: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<EstadoFenologicoLectura> {
        return this.inactivarEstadoCasoDeUso.ejecutar({
            contexto,
            id,
        });
    }
}
