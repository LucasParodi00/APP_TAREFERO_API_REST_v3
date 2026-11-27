import { Controller, Get, Post, Param, Query, Body, HttpCode, HttpStatus, NotFoundException, Inject } from '@nestjs/common';
import type { ContextoSolicitud, ResultadoPaginado } from '../../../../comun/aplicacion';
import { CriteriosPaginacion } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import { CrearCultivoCasoDeUso, InactivarCultivoCasoDeUso } from '../../aplicacion/comandos';
import { TOKEN_CONSULTA_CULTIVOS } from '../../aplicacion/consultas/consulta-cultivos.puerto';
import type { ConsultaCultivos } from '../../aplicacion/consultas/consulta-cultivos.puerto';
import type { CultivoResumenLectura, CultivoDetalleLectura } from '../../aplicacion/modelos-lectura';
import { CrearCultivoDto, ListarCultivosDto } from '../dtos';

@Controller('cultivos')
export class ControladorCultivos {
    constructor(
        private readonly crearCultivoCasoDeUso: CrearCultivoCasoDeUso,
        private readonly inactivarCultivoCasoDeUso: InactivarCultivoCasoDeUso,
        @Inject(TOKEN_CONSULTA_CULTIVOS) private readonly consultaCultivos: ConsultaCultivos,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('CUL-UC-001')
    async crearCultivo(
        @Body() dto: CrearCultivoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<CultivoResumenLectura> {
        return this.crearCultivoCasoDeUso.ejecutar({
            contexto,
            codigo: dto.codigo,
            nombre: dto.nombre,
            descripcion: dto.descripcion,
        });
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    async listarCultivos(@Query() query: ListarCultivosDto): Promise<ResultadoPaginado<CultivoResumenLectura>> {
        const criterios = new CriteriosPaginacion(query.limite, query.desplazamiento);
        return this.consultaCultivos.listar(criterios, {
            estado: query.estado,
            terminoBusqueda: query.terminoBusqueda,
        });
    }

    @Get(':cultivoId')
    @HttpCode(HttpStatus.OK)
    async consultarCultivo(@Param('cultivoId') cultivoId: string): Promise<CultivoDetalleLectura> {
        const cultivo = await this.consultaCultivos.consultarPorId(cultivoId);
        if (!cultivo) {
            throw new NotFoundException(`Cultivo con id "${cultivoId}" no encontrado.`);
        }
        return cultivo;
    }

    @Post(':cultivoId/inactivar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-001')
    async inactivarCultivo(
        @Param('cultivoId') cultivoId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<CultivoResumenLectura> {
        return this.inactivarCultivoCasoDeUso.ejecutar({
            contexto,
            id: cultivoId,
        });
    }
}
