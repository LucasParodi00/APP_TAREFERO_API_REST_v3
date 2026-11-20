import { Module } from '@nestjs/common';
import { ControladorChacras, ControladorLotes } from './presentacion/controladores';
import {
    RegistrarChacraCasoDeUso,
    ModificarChacraCasoDeUso,
    InactivarChacraCasoDeUso,
    RegistrarLoteCasoDeUso,
    DelimitarLoteCasoDeUso,
    ModificarLoteCasoDeUso,
    InactivarLoteCasoDeUso,
    ReactivarLoteCasoDeUso,
} from './aplicacion/comandos';
import {
    ConsultarChacraCasoDeUso,
    ListarChacrasCasoDeUso,
    ConsultarLoteCasoDeUso,
    ListarLotesCasoDeUso,
    ConsultarVersionesGeometricasCasoDeUso,
    TOKEN_CONSULTA_CHACRAS,
    TOKEN_CONSULTA_LOTES,
} from './aplicacion/consultas';
import { TOKEN_REPOSITORIO_CHACRAS, TOKEN_REPOSITORIO_LOTES } from './dominio/repositorios';
import {
    TOKEN_CONSULTA_LOTES_ACTIVOS_POR_CHACRA,
    TOKEN_RESOLVEDOR_CHACRA_PUBLICO,
    TOKEN_RESOLVEDOR_LOTE_PUBLICO,
    TOKEN_SERVICIO_ESPACIAL,
    TOKEN_VERIFICADOR_PROCESOS_CULTIVO,
    TOKEN_VERIFICADOR_PROCESOS_LABORES,
} from './aplicacion/puertos';
import {
    AdaptadorConsultaLotesActivos,
    AdaptadorResolvedorChacraPublico,
    AdaptadorResolvedorLotePublico,
    AdaptadorVerificadorProcesosCultivoNulo,
    AdaptadorVerificadorProcesosLaboresNulo,
} from './infraestructura/adaptadores';
import {
    RepositorioChacrasTypeOrm,
    ConsultaChacrasTypeOrm,
    RepositorioLotesTypeOrm,
    ConsultaLotesTypeOrm,
} from './infraestructura/persistencia';
import { ServicioEspacialPostGis } from './infraestructura/servicios';

@Module({
    controllers: [ControladorChacras, ControladorLotes],
    providers: [
        {
            provide: TOKEN_CONSULTA_LOTES_ACTIVOS_POR_CHACRA,
            useClass: AdaptadorConsultaLotesActivos,
        },
        {
            provide: TOKEN_RESOLVEDOR_CHACRA_PUBLICO,
            useClass: AdaptadorResolvedorChacraPublico,
        },
        {
            provide: TOKEN_RESOLVEDOR_LOTE_PUBLICO,
            useClass: AdaptadorResolvedorLotePublico,
        },
        {
            provide: TOKEN_VERIFICADOR_PROCESOS_CULTIVO,
            useClass: AdaptadorVerificadorProcesosCultivoNulo,
        },
        {
            provide: TOKEN_VERIFICADOR_PROCESOS_LABORES,
            useClass: AdaptadorVerificadorProcesosLaboresNulo,
        },
        {
            provide: TOKEN_REPOSITORIO_CHACRAS,
            useClass: RepositorioChacrasTypeOrm,
        },
        {
            provide: TOKEN_CONSULTA_CHACRAS,
            useClass: ConsultaChacrasTypeOrm,
        },
        {
            provide: TOKEN_REPOSITORIO_LOTES,
            useClass: RepositorioLotesTypeOrm,
        },
        {
            provide: TOKEN_CONSULTA_LOTES,
            useClass: ConsultaLotesTypeOrm,
        },
        {
            provide: TOKEN_SERVICIO_ESPACIAL,
            useClass: ServicioEspacialPostGis,
        },
        RegistrarChacraCasoDeUso,
        ConsultarChacraCasoDeUso,
        ListarChacrasCasoDeUso,
        ModificarChacraCasoDeUso,
        InactivarChacraCasoDeUso,
        RegistrarLoteCasoDeUso,
        DelimitarLoteCasoDeUso,
        ModificarLoteCasoDeUso,
        InactivarLoteCasoDeUso,
        ReactivarLoteCasoDeUso,
        ConsultarLoteCasoDeUso,
        ListarLotesCasoDeUso,
        ConsultarVersionesGeometricasCasoDeUso,
    ],
    exports: [
        TOKEN_RESOLVEDOR_CHACRA_PUBLICO,
        TOKEN_RESOLVEDOR_LOTE_PUBLICO,
        RegistrarChacraCasoDeUso,
        ConsultarChacraCasoDeUso,
        ListarChacrasCasoDeUso,
        ModificarChacraCasoDeUso,
        InactivarChacraCasoDeUso,
        RegistrarLoteCasoDeUso,
        DelimitarLoteCasoDeUso,
        ModificarLoteCasoDeUso,
        InactivarLoteCasoDeUso,
        ReactivarLoteCasoDeUso,
        ConsultarLoteCasoDeUso,
        ListarLotesCasoDeUso,
        ConsultarVersionesGeometricasCasoDeUso,
    ],
})
export class TerritorioModule {}
