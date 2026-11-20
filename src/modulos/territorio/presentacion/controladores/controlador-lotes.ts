import { Controller, Get, Post, Put, Param, Query, Body, Res, HttpCode, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import type { ContextoSolicitud, ResultadoPaginado } from '../../../../comun/aplicacion';
import { ContextoUsuario, VersionIfMatch, IdempotencyKey } from '../../../../comun/presentacion';
import { RegistrarLoteCasoDeUso } from '../../aplicacion/comandos/registrar-lote.caso-de-uso';
import type { ResultadoRegistrarLote } from '../../aplicacion/comandos/registrar-lote.caso-de-uso';
import { DelimitarLoteCasoDeUso } from '../../aplicacion/comandos/delimitar-lote.caso-de-uso';
import type { ResultadoDelimitarLote } from '../../aplicacion/comandos/delimitar-lote.caso-de-uso';
import { ModificarLoteCasoDeUso } from '../../aplicacion/comandos/modificar-lote.caso-de-uso';
import type { ResultadoModificarLote } from '../../aplicacion/comandos/modificar-lote.caso-de-uso';
import { InactivarLoteCasoDeUso } from '../../aplicacion/comandos/inactivar-lote.caso-de-uso';
import type { ResultadoInactivarLote } from '../../aplicacion/comandos/inactivar-lote.caso-de-uso';
import { ReactivarLoteCasoDeUso } from '../../aplicacion/comandos/reactivar-lote.caso-de-uso';
import type { ResultadoReactivarLote } from '../../aplicacion/comandos/reactivar-lote.caso-de-uso';
import { ConsultarLoteCasoDeUso } from '../../aplicacion/consultas/consultar-lote.caso-de-uso';
import { ListarLotesCasoDeUso } from '../../aplicacion/consultas/listar-lotes.caso-de-uso';
import { ConsultarVersionesGeometricasCasoDeUso } from '../../aplicacion/consultas/consultar-versiones-geometricas.caso-de-uso';
import type { LoteDetalleLectura, LoteResumenLectura, VersionGeometricaLectura } from '../../aplicacion/modelos-lectura';
import { RegistrarLoteDto, ModificarLoteDto, DelimitarLoteDto, ListarLotesDto } from '../dtos';

@Controller()
export class ControladorLotes {
    constructor(
        private readonly registrarLoteCasoDeUso: RegistrarLoteCasoDeUso,
        private readonly delimitarLoteCasoDeUso: DelimitarLoteCasoDeUso,
        private readonly modificarLoteCasoDeUso: ModificarLoteCasoDeUso,
        private readonly inactivarLoteCasoDeUso: InactivarLoteCasoDeUso,
        private readonly reactivarLoteCasoDeUso: ReactivarLoteCasoDeUso,
        private readonly consultarLoteCasoDeUso: ConsultarLoteCasoDeUso,
        private readonly listarLotesCasoDeUso: ListarLotesCasoDeUso,
        private readonly consultarVersionesGeometricasCasoDeUso: ConsultarVersionesGeometricasCasoDeUso,
    ) {}

    @Post('chacras/:id/lotes')
    @HttpCode(HttpStatus.CREATED)
    public async registrar(
        @Param('id') chacraId: string,
        @Body() dto: RegistrarLoteDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() _idempotencyKey?: string,
    ): Promise<ResultadoRegistrarLote> {
        void _idempotencyKey;
        const resultado = await this.registrarLoteCasoDeUso.ejecutar({
            contexto,
            chacraId,
            codigo: dto.codigo,
            nombre: dto.nombre,
            delimitacion: dto.delimitacion,
            motivoDelimitacion: dto.motivoDelimitacion,
            tipoSuelo: dto.tipoSuelo,
            sistemaRiego: dto.sistemaRiego,
            notas: dto.notas,
        });

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Get('chacras/:id/lotes')
    @HttpCode(HttpStatus.OK)
    public async listarPorChacra(
        @Param('id') chacraId: string,
        @Query() query: ListarLotesDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ResultadoPaginado<LoteResumenLectura>> {
        return this.listarLotesCasoDeUso.ejecutar({
            contexto,
            chacraId,
            estado: query.estado,
            condicionGeometrica: query.condicionGeometrica,
            limite: query.limite !== undefined ? Number(query.limite) : undefined,
            desplazamiento: query.desplazamiento !== undefined ? Number(query.desplazamiento) : undefined,
        });
    }

    @Get('lotes')
    @HttpCode(HttpStatus.OK)
    public async listar(
        @Query() query: ListarLotesDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<ResultadoPaginado<LoteResumenLectura>> {
        return this.listarLotesCasoDeUso.ejecutar({
            contexto,
            chacraId: query.chacraId,
            estado: query.estado,
            condicionGeometrica: query.condicionGeometrica,
            limite: query.limite !== undefined ? Number(query.limite) : undefined,
            desplazamiento: query.desplazamiento !== undefined ? Number(query.desplazamiento) : undefined,
        });
    }

    @Get('lotes/:id')
    @HttpCode(HttpStatus.OK)
    public async consultar(
        @Param('id') loteId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<LoteDetalleLectura> {
        const resultado = await this.consultarLoteCasoDeUso.ejecutar({
            contexto,
            loteId,
        });

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Put('lotes/:id')
    @HttpCode(HttpStatus.OK)
    public async modificar(
        @Param('id') loteId: string,
        @Body() dto: ModificarLoteDto,
        @VersionIfMatch() versionEsperada: number,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ResultadoModificarLote> {
        const resultado = await this.modificarLoteCasoDeUso.ejecutar({
            contexto,
            loteId,
            versionEsperada,
            nombre: dto.nombre,
            tipoSuelo: dto.tipoSuelo,
            sistemaRiego: dto.sistemaRiego,
            notas: dto.notas,
        });

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post('lotes/:id/delimitar')
    @HttpCode(HttpStatus.OK)
    public async delimitar(
        @Param('id') loteId: string,
        @Body() dto: DelimitarLoteDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() _idempotencyKey?: string,
    ): Promise<ResultadoDelimitarLote> {
        void _idempotencyKey;
        const resultado = await this.delimitarLoteCasoDeUso.ejecutar({
            contexto,
            loteId,
            delimitacion: dto.delimitacion,
            motivo: dto.motivo,
        });

        res.setHeader('ETag', `W/"${resultado.versionLote}"`);
        return resultado;
    }

    @Post('lotes/:id/inactivar')
    @HttpCode(HttpStatus.OK)
    public async inactivar(
        @Param('id') loteId: string,
        @VersionIfMatch() versionEsperada: number,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() _idempotencyKey?: string,
    ): Promise<ResultadoInactivarLote> {
        void _idempotencyKey;
        const resultado = await this.inactivarLoteCasoDeUso.ejecutar({
            contexto,
            loteId,
            versionEsperada,
        });

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Post('lotes/:id/reactivar')
    @HttpCode(HttpStatus.OK)
    public async reactivar(
        @Param('id') loteId: string,
        @VersionIfMatch() versionEsperada: number,
        @ContextoUsuario() contexto: ContextoSolicitud,
        @Res({ passthrough: true }) res: Response,
        @IdempotencyKey() _idempotencyKey?: string,
    ): Promise<ResultadoReactivarLote> {
        void _idempotencyKey;
        const resultado = await this.reactivarLoteCasoDeUso.ejecutar({
            contexto,
            loteId,
            versionEsperada,
        });

        res.setHeader('ETag', `W/"${resultado.version}"`);
        return resultado;
    }

    @Get('lotes/:id/geometrias')
    @HttpCode(HttpStatus.OK)
    public async consultarVersionesGeometricas(
        @Param('id') loteId: string,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ): Promise<VersionGeometricaLectura[]> {
        return this.consultarVersionesGeometricasCasoDeUso.ejecutar({
            contexto,
            loteId,
        });
    }
}
