import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Post,
    Query,
    Res,
} from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { HuellaSolicitud } from '../../../../comun/dominio';
import { IdempotencyKey, VersionIfMatch } from '../../../../comun/presentacion';
import { ContextoUsuario } from '../decoradores/contexto-usuario.decorador';
import { RequierePermiso } from '../guardias/requiere-permiso.decorador';
import { SolicitudAsignacionTerritorialDto } from '../dtos/solicitud-asignacion-territorial.dto';
import { FiltrosListadoAsignacionesTerritorialesDto } from '../dtos/filtros-listado-asignaciones-territoriales.dto';
import { CoordinadorEscriturasTerritoriales } from '../../aplicacion/servicios/coordinador-escrituras-territoriales';
import { ConsultarAsignacionTerritorial } from '../../aplicacion/consultas/consultar-asignacion-territorial.caso-de-uso';
import { ListarAsignacionesTerritoriales } from '../../aplicacion/consultas/listar-asignaciones-territoriales.caso-de-uso';
import type {
    AsignacionTerritorialLectura,
    ResultadoListadoAsignacionesTerritoriales,
    DireccionOrden,
} from '../../aplicacion/puertos/consulta-asignaciones-territoriales.puerto';

@Controller('empresas/:empresaId/asignaciones-territoriales')
export class ControladorAsignacionesTerritoriales {
    constructor(
        private readonly coordinadorEscrituras: CoordinadorEscriturasTerritoriales,
        private readonly consultarAsignacionCasoDeUso: ConsultarAsignacionTerritorial,
        private readonly listarAsignacionesCasoDeUso: ListarAsignacionesTerritoriales,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('ACC-UC-013')
    async asignarCapatazAChacra(
        @Param('empresaId') empresaId: string,
        @Body() dto: SolicitudAsignacionTerritorialDto,
        @IdempotencyKey({ requerido: true }) idempotencyKey: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<AsignacionTerritorialLectura> {
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: `/empresas/${empresaId}/asignaciones-territoriales`,
            cuerpo: dto,
        });

        const respuesta = await this.coordinadorEscrituras.asignarCapatazAChacra({
            comando: {
                empresaId,
                cuentaEmpresaId: dto.cuentaEmpresaId,
                chacraId: dto.chacraId,
            },
            contexto,
            claveIdempotencia: idempotencyKey,
            huella,
        });

        res.setHeader('ETag', `"${respuesta.datos.version}"`);
        return respuesta.datos;
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('ACC-UC-016')
    async listarAsignacionesTerritoriales(
        @Param('empresaId') empresaId: string,
        @Query() query: FiltrosListadoAsignacionesTerritorialesDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ResultadoListadoAsignacionesTerritoriales> {
        return await this.listarAsignacionesCasoDeUso.ejecutar(
            {
                empresaId,
                filtros: {
                    limite: query.limite,
                    desplazamiento: query.desplazamiento,
                    cuentaEmpresaId: query.cuentaEmpresaId,
                    chacraId: query.chacraId,
                    estado: query.estado,
                    ordenarPor: query.ordenarPor,
                    direccionOrden: query.direccion ? (query.direccion.toUpperCase() as DireccionOrden) : undefined,
                },
            },
            contexto,
        );
    }

    @Get(':asignacionId')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('ACC-UC-016')
    async consultarAsignacionTerritorial(
        @Param('empresaId') empresaId: string,
        @Param('asignacionId') asignacionId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<AsignacionTerritorialLectura> {
        const resultado = await this.consultarAsignacionCasoDeUso.ejecutar(
            {
                asignacionId,
                empresaId,
            },
            contexto,
        );

        res.setHeader('ETag', `"${resultado.version}"`);
        return resultado;
    }

    @Post(':asignacionId/inactivar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('ACC-UC-014')
    async inactivarAsignacionTerritorial(
        @Param('empresaId') empresaId: string,
        @Param('asignacionId') asignacionId: string,
        @VersionIfMatch() versionEsperada: number,
        @IdempotencyKey({ requerido: true }) idempotencyKey: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<AsignacionTerritorialLectura> {
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: `/empresas/${empresaId}/asignaciones-territoriales/${asignacionId}/inactivar`,
            parametros: { versionEsperada },
        });

        const respuesta = await this.coordinadorEscrituras.inactivarAsignacionTerritorial({
            comando: {
                empresaId,
                asignacionId,
                versionEsperada,
            },
            contexto,
            claveIdempotencia: idempotencyKey,
            huella,
        });

        res.setHeader('ETag', `"${respuesta.datos.version}"`);
        return respuesta.datos;
    }

    @Post(':asignacionId/reactivar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('ACC-UC-015')
    async reactivarAsignacionTerritorial(
        @Param('empresaId') empresaId: string,
        @Param('asignacionId') asignacionId: string,
        @VersionIfMatch() versionEsperada: number,
        @IdempotencyKey({ requerido: true }) idempotencyKey: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<AsignacionTerritorialLectura> {
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: `/empresas/${empresaId}/asignaciones-territoriales/${asignacionId}/reactivar`,
            parametros: { versionEsperada },
        });

        const respuesta = await this.coordinadorEscrituras.reactivarAsignacionTerritorial({
            comando: {
                empresaId,
                asignacionId,
                versionEsperada,
            },
            contexto,
            claveIdempotencia: idempotencyKey,
            huella,
        });

        res.setHeader('ETag', `"${respuesta.datos.version}"`);
        return respuesta.datos;
    }
}
