import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    SolicitudRegistrarEntregaDto,
    SolicitudRecepcionConciliacionDto,
    ConsultaListarEntregasDto,
} from '../dtos/entregas.dtos';
import { RegistrarEntregaDespachoCasoUso } from '../../aplicacion/casos-uso/registrar-entrega-despacho.caso-uso';
import { RegistrarRecepcionConciliacionCasoUso } from '../../aplicacion/casos-uso/registrar-recepcion-conciliacion.caso-uso';
import { ConsultarEntregasCasoUso } from '../../aplicacion/casos-uso/consultar-entregas.caso-uso';

@Controller('cosechas/entregas')
export class EntregasControlador {
    constructor(
        private readonly registrarEntregaCasoUso: RegistrarEntregaDespachoCasoUso,
        private readonly registrarRecepcionCasoUso: RegistrarRecepcionConciliacionCasoUso,
        private readonly consultarEntregasCasoUso: ConsultarEntregasCasoUso,
    ) {}

    @Get()
    @RequierePermiso('COS-UC-007')
    async listar(@Query() query: ConsultaListarEntregasDto, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultarEntregasCasoUso.listarPaginado({
            empresaId: contexto.empresaId!,
            destinoTerceroId: query.destinoTerceroId,
            estado: query.estado,
            limite: Number(query.limite ?? 20),
            desplazamiento: Number(query.desplazamiento ?? 0),
        });
    }

    @Get(':id')
    @RequierePermiso('COS-UC-007')
    async obtener(@Param('id') id: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultarEntregasCasoUso.obtenerPorId(id, contexto.empresaId!);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequierePermiso('COS-UC-007')
    async registrar(@Body() body: SolicitudRegistrarEntregaDto, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.registrarEntregaCasoUso.ejecutar({
            empresaId: contexto.empresaId!,
            numeroRemito: body.numeroRemito,
            destinoTerceroId: body.destinoTerceroId,
            fechaSalida: new Date(body.fechaSalida),
            choferNombre: body.choferNombre,
            vehiculoPatente: body.vehiculoPatente,
            transportistaTerceroId: body.transportistaTerceroId,
            lineas: body.lineas.map((l) => ({
                lineaCosechaId: l.lineaCosechaId,
                cantidadDespachada: l.cantidadDespachada,
            })),
        });
    }

    @Post(':id/recepcion-conciliacion')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('COS-UC-008')
    async registrarRecepcion(
        @Param('id') id: string,
        @Body() body: SolicitudRecepcionConciliacionDto,
        @ContextoUsuario() contexto: ContextoSolicitud,
    ) {
        return this.registrarRecepcionCasoUso.ejecutar({
            entregaId: id,
            empresaId: contexto.empresaId!,
            fechaRecepcion: new Date(body.fechaRecepcion),
            cantidadAceptada: body.cantidadAceptada,
            motivoDiferencia: body.motivoDiferencia,
            ticketDestinoArchivoId: body.ticketDestinoArchivoId,
        });
    }
}
