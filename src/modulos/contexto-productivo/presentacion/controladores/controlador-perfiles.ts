import { Controller, Get, Post, Put, Param, Query, Body, HttpCode, HttpStatus, NotFoundException, Inject } from '@nestjs/common';
import type { ContextoSolicitud, ResultadoPaginado } from '../../../../comun/aplicacion';
import { CriteriosPaginacion } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import {
    CrearPerfilCultivoCasoDeUso,
    CrearVersionPerfilCasoDeUso,
    ModificarBorradorPerfilCasoDeUso,
    PublicarVersionPerfilCasoDeUso,
    InactivarVersionPerfilCasoDeUso,
} from '../../aplicacion/comandos';
import { ConsultarPerfilCasoDeUso, ListarPerfilesCasoDeUso } from '../../aplicacion/consultas';
import { TOKEN_CONSULTA_PERFILES } from '../../aplicacion/consultas/consulta-perfiles.puerto';
import type { ConsultaPerfiles } from '../../aplicacion/consultas/consulta-perfiles.puerto';
import type { PerfilResumenLectura, PerfilDetalleLectura, VersionPerfilLectura } from '../../aplicacion/modelos-lectura';
import { CrearPerfilDto, CrearVersionPerfilDto, ModificarBorradorDto, ListarPerfilesDto } from '../dtos';

@Controller('perfiles-cultivo')
export class ControladorPerfiles {
    constructor(
        private readonly crearPerfilCasoDeUso: CrearPerfilCultivoCasoDeUso,
        private readonly crearVersionCasoDeUso: CrearVersionPerfilCasoDeUso,
        private readonly modificarBorradorCasoDeUso: ModificarBorradorPerfilCasoDeUso,
        private readonly publicarVersionCasoDeUso: PublicarVersionPerfilCasoDeUso,
        private readonly inactivarVersionCasoDeUso: InactivarVersionPerfilCasoDeUso,
        private readonly consultarPerfilCasoDeUso: ConsultarPerfilCasoDeUso,
        private readonly listarPerfilesCasoDeUso: ListarPerfilesCasoDeUso,
        @Inject(TOKEN_CONSULTA_PERFILES) private readonly consultaPerfiles: ConsultaPerfiles,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('CUL-UC-002')
    async crearPerfil(
        @Body() dto: CrearPerfilDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<PerfilDetalleLectura> {
        return this.crearPerfilCasoDeUso.ejecutar({
            contexto,
            cultivoId: dto.cultivoId,
            alcance: dto.alcance,
            empresaId: dto.empresaId,
            loteId: dto.loteId,
            nombre: dto.nombre,
            descripcion: dto.descripcion,
            campos: dto.campos?.map((c, idx) => ({
                ...c,
                orden: c.orden ?? idx + 1,
                validaciones: c.validaciones as any,
            })),
        });
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    async listarPerfiles(
        @Query() query: ListarPerfilesDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ResultadoPaginado<PerfilResumenLectura>> {
        const criterios = new CriteriosPaginacion(query.limite, query.desplazamiento);
        return this.listarPerfilesCasoDeUso.ejecutar({
            contexto,
            criterios,
            filtros: {
                cultivoId: query.cultivoId,
                alcance: query.alcance,
                empresaId: query.empresaId,
                loteId: query.loteId,
            },
        });
    }

    @Get(':perfilId')
    @HttpCode(HttpStatus.OK)
    async consultarPerfil(
        @Param('perfilId') perfilId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<PerfilDetalleLectura> {
        return this.consultarPerfilCasoDeUso.ejecutar({
            contexto,
            id: perfilId,
        });
    }

    @Post(':perfilId/versiones')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('CUL-UC-002')
    async crearVersion(
        @Param('perfilId') perfilId: string,
        @Body() dto: CrearVersionPerfilDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<VersionPerfilLectura> {
        return this.crearVersionCasoDeUso.ejecutar({
            contexto,
            perfilId,
            versionPadreId: dto.versionPadreId,
            campos: dto.campos?.map((c, idx) => ({
                ...c,
                orden: c.orden ?? idx + 1,
                validaciones: c.validaciones as any,
            })),
        });
    }

    @Get(':perfilId/versiones/:versionId')
    @HttpCode(HttpStatus.OK)
    async consultarVersion(
        @Param('perfilId') perfilId: string,
        @Param('versionId') versionId: string,
    ): Promise<VersionPerfilLectura> {
        const version = await this.consultaPerfiles.consultarVersion(perfilId, versionId);
        if (!version) {
            throw new NotFoundException(`Versión "${versionId}" del perfil "${perfilId}" no encontrada.`);
        }
        return version;
    }

    @Put(':perfilId/versiones/:versionId')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-002')
    async modificarBorrador(
        @Param('perfilId') perfilId: string,
        @Param('versionId') versionId: string,
        @Body() dto: ModificarBorradorDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<VersionPerfilLectura> {
        return this.modificarBorradorCasoDeUso.ejecutar({
            contexto,
            perfilId,
            versionId,
            campos: dto.campos.map((c, idx) => ({
                ...c,
                orden: c.orden ?? idx + 1,
                validaciones: c.validaciones as any,
            })),
        });
    }

    @Post(':perfilId/versiones/:versionId/publicar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-002')
    async publicarVersion(
        @Param('perfilId') perfilId: string,
        @Param('versionId') versionId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<VersionPerfilLectura> {
        return this.publicarVersionCasoDeUso.ejecutar({
            contexto,
            perfilId,
            versionId,
        });
    }

    @Post(':perfilId/versiones/:versionId/inactivar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-002')
    async inactivarVersion(
        @Param('perfilId') perfilId: string,
        @Param('versionId') versionId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<VersionPerfilLectura> {
        return this.inactivarVersionCasoDeUso.ejecutar({
            contexto,
            perfilId,
            versionId,
        });
    }
}
