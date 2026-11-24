import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario, RequierePermiso } from '../../../../comun/presentacion';
import { ResolverContextoProductivoCasoDeUso } from '../../aplicacion/consultas';
import { ResolverContextoProductivoDto } from '../dtos';

@Controller('contexto-productivo')
export class ControladorContextoProductivo {
    constructor(private readonly resolverContextoProductivoCasoDeUso: ResolverContextoProductivoCasoDeUso) {}

    @Post('resolver')
    @HttpCode(HttpStatus.OK)
    @RequierePermiso('CUL-UC-011')
    async resolverContexto(@Body() dto: ResolverContextoProductivoDto, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.resolverContextoProductivoCasoDeUso.resolverContexto({
            empresaId: contexto.empresaId ?? '',
            loteId: dto.loteId,
            implantacionId: dto.implantacionId,
            cicloId: dto.cicloId,
            fecha: dto.fecha,
            destinoPerfil: dto.destinoPerfil,
        });
    }
}
