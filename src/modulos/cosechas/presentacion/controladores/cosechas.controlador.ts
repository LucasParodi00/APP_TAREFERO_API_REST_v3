import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    SolicitudRegistrarCosechaDto,
    SolicitudRegistrarPesajeDto,
    ConsultaListarCosechasDto,
    SolicitudAlmacenarLineaDto,
} from '../dtos';
import { RegistrarCosechaCasoUso } from '../../aplicacion/casos-uso/registrar-cosecha.caso-uso';
import { RegistrarPesajeCosechaCasoUso } from '../../aplicacion/casos-uso/registrar-pesaje-cosecha.caso-uso';
import { ConsultarCosechasCasoUso } from '../../aplicacion/casos-uso/consultar-cosechas.caso-uso';
import { DestinarLineaAlmacenamientoCasoUso } from '../../aplicacion/casos-uso/destinar-linea-almacenamiento.caso-uso';

@Controller('cosechas')
export class CosechasControlador {
    constructor(
        private readonly registrarCosechaCasoUso: RegistrarCosechaCasoUso,
        private readonly registrarPesajeCasoUso: RegistrarPesajeCosechaCasoUso,
        private readonly consultarCosechasCasoUso: ConsultarCosechasCasoUso,
        private readonly destinarLineaAlmacenamientoCasoUso: DestinarLineaAlmacenamientoCasoUso,
    ) {}

    @Get()
    @RequierePermiso('COS-UC-004')
    async listar(@Query() query: ConsultaListarCosechasDto, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultarCosechasCasoUso.listarPaginado({
            empresaId: contexto.empresaId!,
            chacraId: query.chacraId,
            loteId: query.loteId,
            implantacionId: query.implantacionId,
            cicloProductivoId: query.cicloProductivoId,
            estado: query.estado,
            limite: Number(query.limite ?? 20),
            desplazamiento: Number(query.desplazamiento ?? 0),
        });
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('COS-UC-004')
    async registrar(@Body() body: SolicitudRegistrarCosechaDto, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.registrarCosechaCasoUso.ejecutar({
            empresaId: contexto.empresaId!,
            responsableId: body.responsableCuentaId,
            fecha: new Date(body.fecha),
            chacraId: body.chacraId,
            loteId: body.loteId,
            implantacionId: body.implantacionId,
            cicloProductivoId: body.cicloProductivoId,
            laborId: body.laborId,
            lineas: body.lineas.map((l) => ({
                productoId: l.articuloId,
                partida: l.partida,
                clasificacion: l.clasificacion,
                cantidadTotal: l.cantidadTotal,
                unidadId: l.unidadId,
            })),
            observaciones: body.observaciones,
        });
    }

    @Get(':id')
    @RequierePermiso('COS-UC-004')
    async obtener(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultarCosechasCasoUso.obtenerPorId(id, contexto.empresaId!);
    }

    @Post(':id/pesajes')
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('COS-UC-005')
    async registrarPesaje(
        @Param('id') id: string,
        @Body() body: SolicitudRegistrarPesajeDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ) {
        return this.registrarPesajeCasoUso.ejecutar({
            cosechaId: id,
            empresaId: contexto.empresaId!,
            pesoBruto: body.pesoBruto,
            pesoTara: body.pesoTara,
            balanza: body.balanza || 'Báscula General',
            momento: body.momento,
            ticketArchivoId: body.ticketArchivoId,
            observaciones: body.observaciones,
        });
    }

    @Get(':id/pesajes')
    @RequierePermiso('COS-UC-005')
    async listarPesajes(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultarCosechasCasoUso.listarPesajes(id, contexto.empresaId!);
    }

    @Post('lineas/:id/almacenar')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('COS-UC-006')
    async almacenarLinea(
        @Param('id') lineaId: string,
        @Body() body: SolicitudAlmacenarLineaDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ) {
        return this.destinarLineaAlmacenamientoCasoUso.ejecutar({
            lineaCosechaId: lineaId,
            empresaId: contexto.empresaId!,
            almacenId: body.almacenId,
            cantidad: body.cantidad,
            fecha: body.fecha ? new Date(body.fecha) : undefined,
        });
    }
}
