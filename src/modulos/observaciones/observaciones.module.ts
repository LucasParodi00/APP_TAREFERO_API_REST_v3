import { Module } from '@nestjs/common';
import { ControladorTiposObservacion, ControladorObservaciones } from './presentacion/controladores';
import {
    CrearTipoObservacionCasoDeUso,
    ModificarTipoObservacionCasoDeUso,
    InactivarTipoObservacionCasoDeUso,
    RegistrarObservacionCasoDeUso,
    AdjuntarEvidenciaCasoDeUso,
    CorregirObservacionCasoDeUso,
    AnularObservacionCasoDeUso,
    ListarTiposObservacionCasoDeUso,
    ConsultarTipoObservacionCasoDeUso,
    ListarObservacionesCasoDeUso,
    ConsultarObservacionCasoDeUso,
} from './aplicacion';
import {
    TOKEN_REPOSITORIO_TIPOS_OBSERVACION,
    TOKEN_CONSULTA_TIPOS_OBSERVACION,
    TOKEN_REPOSITORIO_OBSERVACIONES,
    TOKEN_CONSULTA_OBSERVACIONES,
    TOKEN_SERVICIO_TERRITORIO_OBSERVACIONES,
    TOKEN_SERVICIO_ARCHIVOS_OBSERVACIONES,
    TOKEN_VERIFICADOR_EMPLEADO_OBSERVACIONES,
} from './aplicacion/puertos';
import {
    RepositorioTiposObservacionTypeOrm,
    ConsultaTiposObservacionTypeOrm,
    RepositorioObservacionesTypeOrm,
    ConsultaObservacionesTypeOrm,
    AdaptadorServicioTerritorioObservaciones,
    AdaptadorServicioArchivosObservaciones,
    AdaptadorVerificadorEmpleadoObservador,
} from './infraestructura';

@Module({
    controllers: [ControladorTiposObservacion, ControladorObservaciones],
    providers: [
        {
            provide: TOKEN_REPOSITORIO_TIPOS_OBSERVACION,
            useClass: RepositorioTiposObservacionTypeOrm,
        },
        {
            provide: TOKEN_CONSULTA_TIPOS_OBSERVACION,
            useClass: ConsultaTiposObservacionTypeOrm,
        },
        {
            provide: TOKEN_REPOSITORIO_OBSERVACIONES,
            useClass: RepositorioObservacionesTypeOrm,
        },
        {
            provide: TOKEN_CONSULTA_OBSERVACIONES,
            useClass: ConsultaObservacionesTypeOrm,
        },
        {
            provide: TOKEN_SERVICIO_TERRITORIO_OBSERVACIONES,
            useClass: AdaptadorServicioTerritorioObservaciones,
        },
        {
            provide: TOKEN_SERVICIO_ARCHIVOS_OBSERVACIONES,
            useClass: AdaptadorServicioArchivosObservaciones,
        },
        {
            provide: TOKEN_VERIFICADOR_EMPLEADO_OBSERVACIONES,
            useClass: AdaptadorVerificadorEmpleadoObservador,
        },
        CrearTipoObservacionCasoDeUso,
        ModificarTipoObservacionCasoDeUso,
        InactivarTipoObservacionCasoDeUso,
        ListarTiposObservacionCasoDeUso,
        ConsultarTipoObservacionCasoDeUso,
        RegistrarObservacionCasoDeUso,
        AdjuntarEvidenciaCasoDeUso,
        CorregirObservacionCasoDeUso,
        AnularObservacionCasoDeUso,
        ListarObservacionesCasoDeUso,
        ConsultarObservacionCasoDeUso,
    ],
    exports: [
        CrearTipoObservacionCasoDeUso,
        ModificarTipoObservacionCasoDeUso,
        InactivarTipoObservacionCasoDeUso,
        ListarTiposObservacionCasoDeUso,
        ConsultarTipoObservacionCasoDeUso,
        RegistrarObservacionCasoDeUso,
        AdjuntarEvidenciaCasoDeUso,
        CorregirObservacionCasoDeUso,
        AnularObservacionCasoDeUso,
        ListarObservacionesCasoDeUso,
        ConsultarObservacionCasoDeUso,
        TOKEN_CONSULTA_OBSERVACIONES,
        TOKEN_CONSULTA_TIPOS_OBSERVACION,
    ],
})
export class ObservacionesModule {}
