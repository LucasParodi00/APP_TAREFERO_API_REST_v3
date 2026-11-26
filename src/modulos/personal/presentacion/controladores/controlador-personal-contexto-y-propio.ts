import { Controller, Get, Param } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ContextoUsuario } from '../../../../comun/presentacion';
import { ConsultarInformacionPropiaCasoDeUso, ResolverContextoPersonalCasoDeUso } from '../../aplicacion/consultas';

@Controller('personal')
export class ControladorPersonalContextoYPropio {
    constructor(
        private readonly consultarInformacionPropiaCasoDeUso: ConsultarInformacionPropiaCasoDeUso,
        private readonly resolverContextoPersonalCasoDeUso: ResolverContextoPersonalCasoDeUso,
    ) {}

    @Get('mi-informacion')
    async consultarInformacionPropia(@ContextoUsuario() contexto: ContextoSolicitud) {
        return this.consultarInformacionPropiaCasoDeUso.ejecutar(contexto);
    }

    @Get('empleados/:empleadoId/contexto')
    async resolverContexto(@Param('empleadoId') empleadoId: string, @ContextoUsuario() contexto: ContextoSolicitud) {
        return this.resolverContextoPersonalCasoDeUso.ejecutar({ empleadoId }, contexto);
    }
}
