import { Controller, Get, Post, Param, Query, Body, HttpCode, HttpStatus, Inject } from '@nestjs/common';
import type { ContextoSolicitud, ResultadoPaginado } from '../../../../comun/aplicacion';
import { CriteriosPaginacion } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import {
    HabilitarCultivoEmpresaCasoDeUso,
    InhabilitarCultivoEmpresaCasoDeUso,
    HabilitarVariedadEmpresaCasoDeUso,
    InhabilitarVariedadEmpresaCasoDeUso,
} from '../../aplicacion/comandos';
import { ListarHabilitacionesProductivasCasoDeUso } from '../../aplicacion/consultas';
import type { HabilitacionCultivoLectura, HabilitacionVariedadLectura } from '../../aplicacion/modelos-lectura';
import {
    TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO,
} from '../../dominio/repositorios/repositorio-habilitaciones-cultivo';
import type {
    RepositorioHabilitacionesCultivo,
} from '../../dominio/repositorios/repositorio-habilitaciones-cultivo';
import {
    TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD,
} from '../../dominio/repositorios/repositorio-habilitaciones-variedad';
import type {
    RepositorioHabilitacionesVariedad,
} from '../../dominio/repositorios/repositorio-habilitaciones-variedad';
import { HabilitarCultivoDto, HabilitarVariedadDto, ListarHabilitacionesDto } from '../dtos';

@Controller('habilitaciones-productivas')
export class ControladorHabilitaciones {
    constructor(
        private readonly listarHabilitacionesCasoDeUso: ListarHabilitacionesProductivasCasoDeUso,
        private readonly habilitarCultivoCasoDeUso: HabilitarCultivoEmpresaCasoDeUso,
        private readonly inhabilitarCultivoCasoDeUso: InhabilitarCultivoEmpresaCasoDeUso,
        private readonly habilitarVariedadCasoDeUso: HabilitarVariedadEmpresaCasoDeUso,
        private readonly inhabilitarVariedadCasoDeUso: InhabilitarVariedadEmpresaCasoDeUso,
        @Inject(TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO)
        private readonly repoHabCultivo: RepositorioHabilitacionesCultivo,
        @Inject(TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD)
        private readonly repoHabVariedad: RepositorioHabilitacionesVariedad,
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-012')
    async listarHabilitaciones(
        @Query() query: ListarHabilitacionesDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ResultadoPaginado<HabilitacionCultivoLectura | HabilitacionVariedadLectura>> {
        const empresaId = contexto.empresaId ?? '';
        const criterios = new CriteriosPaginacion(query.limite, query.desplazamiento);
        return this.listarHabilitacionesCasoDeUso.ejecutar({
            contexto,
            empresaId,
            tipo: 'CULTIVO',
            cultivoId: query.cultivoId,
            estado: query.estado,
            paginacion: criterios,
        });
    }

    @Post('cultivos')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('CUL-UC-012')
    async habilitarCultivo(
        @Body() dto: HabilitarCultivoDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<HabilitacionCultivoLectura> {
        return this.habilitarCultivoCasoDeUso.ejecutar({
            contexto,
            empresaId: contexto.empresaId ?? '',
            cultivoId: dto.cultivoId,
        });
    }

    @Post('cultivos/:habilitacionId/habilitar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-012')
    async rehabilitarCultivo(
        @Param('habilitacionId') habilitacionId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<HabilitacionCultivoLectura> {
        let cultivoId = habilitacionId;
        if (this.repoHabCultivo.buscarPorId) {
            const hab = await this.repoHabCultivo.buscarPorId(new IdentificadorUuid(habilitacionId));
            if (hab) {
                cultivoId = hab.cultivoId.valor;
            }
        }
        return this.habilitarCultivoCasoDeUso.ejecutar({
            contexto,
            empresaId: contexto.empresaId ?? '',
            cultivoId,
        });
    }

    @Post('cultivos/:habilitacionId/inhabilitar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-012')
    async inhabilitarCultivo(
        @Param('habilitacionId') habilitacionId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<HabilitacionCultivoLectura> {
        let cultivoId = habilitacionId;
        if (this.repoHabCultivo.buscarPorId) {
            const hab = await this.repoHabCultivo.buscarPorId(new IdentificadorUuid(habilitacionId));
            if (hab) {
                cultivoId = hab.cultivoId.valor;
            }
        }
        return this.inhabilitarCultivoCasoDeUso.ejecutar({
            contexto,
            empresaId: contexto.empresaId ?? '',
            cultivoId,
        });
    }

    @Post('variedades')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('CUL-UC-012')
    async habilitarVariedad(
        @Body() dto: HabilitarVariedadDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<HabilitacionVariedadLectura> {
        return this.habilitarVariedadCasoDeUso.ejecutar({
            contexto,
            empresaId: contexto.empresaId ?? '',
            variedadId: dto.variedadId,
        });
    }

    @Post('variedades/:habilitacionId/habilitar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-012')
    async rehabilitarVariedad(
        @Param('habilitacionId') habilitacionId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<HabilitacionVariedadLectura> {
        let variedadId = habilitacionId;
        if (this.repoHabVariedad.buscarPorId) {
            const hab = await this.repoHabVariedad.buscarPorId(new IdentificadorUuid(habilitacionId));
            if (hab) {
                variedadId = hab.variedadId.valor;
            }
        }
        return this.habilitarVariedadCasoDeUso.ejecutar({
            contexto,
            empresaId: contexto.empresaId ?? '',
            variedadId,
        });
    }

    @Post('variedades/:habilitacionId/inhabilitar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-012')
    async inhabilitarVariedad(
        @Param('habilitacionId') habilitacionId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<HabilitacionVariedadLectura> {
        let variedadId = habilitacionId;
        if (this.repoHabVariedad.buscarPorId) {
            const hab = await this.repoHabVariedad.buscarPorId(new IdentificadorUuid(habilitacionId));
            if (hab) {
                variedadId = hab.variedadId.valor;
            }
        }
        return this.inhabilitarVariedadCasoDeUso.ejecutar({
            contexto,
            empresaId: contexto.empresaId ?? '',
            variedadId,
        });
    }
}
