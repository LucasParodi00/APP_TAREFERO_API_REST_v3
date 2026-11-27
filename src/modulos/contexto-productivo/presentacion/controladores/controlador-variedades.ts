import { Controller, Get, Post, Param, Query, Body, HttpCode, HttpStatus, NotFoundException, Inject } from '@nestjs/common';
import type { ContextoSolicitud, ResultadoPaginado } from '../../../../comun/aplicacion';
import { CriteriosPaginacion } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import { CrearVariedadCasoDeUso, InactivarVariedadCasoDeUso } from '../../aplicacion/comandos';
import { TOKEN_CONSULTA_VARIEDADES } from '../../aplicacion/consultas/consulta-variedades.puerto';
import type { ConsultaVariedades } from '../../aplicacion/consultas/consulta-variedades.puerto';
import type { VariedadResumenLectura, VariedadDetalleLectura } from '../../aplicacion/modelos-lectura';
import { CrearVariedadDto, ListarVariedadesDto } from '../dtos';

@Controller()
export class ControladorVariedades {
    constructor(
        private readonly crearVariedadCasoDeUso: CrearVariedadCasoDeUso,
        private readonly inactivarVariedadCasoDeUso: InactivarVariedadCasoDeUso,
        @Inject(TOKEN_CONSULTA_VARIEDADES) private readonly consultaVariedades: ConsultaVariedades,
    ) {}

    @Post('cultivos/:cultivoId/variedades')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('CUL-UC-001')
    async crearVariedad(
        @Param('cultivoId') cultivoId: string,
        @Body() dto: CrearVariedadDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<VariedadResumenLectura> {
        return this.crearVariedadCasoDeUso.ejecutar({
            contexto,
            cultivoId,
            codigo: dto.codigo,
            nombre: dto.nombre,
            descripcion: dto.descripcion,
        });
    }

    @Get('cultivos/:cultivoId/variedades')
    @HttpCode(HttpStatus.OK)
    async listarVariedades(
        @Param('cultivoId') cultivoId: string,
        @Query() query: ListarVariedadesDto,
    ): Promise<ResultadoPaginado<VariedadResumenLectura>> {
        const criterios = new CriteriosPaginacion(query.limite, query.desplazamiento);
        return this.consultaVariedades.listar(criterios, {
            cultivoId,
            estado: query.estado,
            terminoBusqueda: query.terminoBusqueda,
        });
    }

    @Get('variedades/:variedadId')
    @HttpCode(HttpStatus.OK)
    async consultarVariedad(@Param('variedadId') variedadId: string): Promise<VariedadDetalleLectura> {
        const variedad = await this.consultaVariedades.consultarPorId(variedadId);
        if (!variedad) {
            throw new NotFoundException(`Variedad con id "${variedadId}" no encontrada.`);
        }
        return variedad;
    }

    @Post('variedades/:variedadId/inactivar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-001')
    async inactivarVariedad(
        @Param('variedadId') variedadId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<VariedadResumenLectura> {
        return this.inactivarVariedadCasoDeUso.ejecutar({
            contexto,
            id: variedadId,
        });
    }
}
