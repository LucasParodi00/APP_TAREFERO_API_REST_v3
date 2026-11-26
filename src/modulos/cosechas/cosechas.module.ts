import { Module } from '@nestjs/common';
import { PersonalModule } from '../personal/personal.module';
import { HechosProductivosControlador } from './presentacion/controladores/hechos-productivos.controlador';
import { CosechasControlador } from './presentacion/controladores/cosechas.controlador';
import { EntregasControlador } from './presentacion/controladores/entregas.controlador';
import {
    RegistrarHechoProductivoCasoUso,
    ConfirmarHechoProductivoCasoUso,
    CorregirHechoProductivoCasoUso,
    AnularHechoProductivoCasoUso,
    ConsultarHechosProductivosCasoUso,
    ProveerHechosConfirmadosLiquidacionServicio,
    RegistrarCosechaCasoUso,
    RegistrarPesajeCosechaCasoUso,
    ConsultarCosechasCasoUso,
    DestinarLineaAlmacenamientoCasoUso,
    RegistrarEntregaDespachoCasoUso,
    RegistrarRecepcionConciliacionCasoUso,
    ConsultarEntregasCasoUso,
} from './aplicacion';
import {
    REPOSITORIO_HECHO_PRODUCTIVO,
    CONSULTA_HECHO_PRODUCTIVO,
    VALIDADOR_EMPLEADO_COSECHA,
    VALIDADOR_UNIDAD_CANONICA,
    PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO,
    REPOSITORIO_COSECHA,
    CONSULTA_COSECHA,
    VALIDADOR_TERRITORIO_COSECHA,
    VALIDADOR_CONTEXTO_PRODUCTIVO_COSECHA,
    REPOSITORIO_ENTREGA,
    CONSULTA_ENTREGA,
    SERVICIO_ENTRADA_EXISTENCIAS,
    VALIDADOR_DESTINO_TERCERO,
} from './aplicacion/puertos';
import { RepositorioHechoProductivoTypeOrm } from './infraestructura/persistencia/repositorios/repositorio-hecho-productivo.typeorm';
import { ConsultaHechoProductivoTypeOrm } from './infraestructura/persistencia/consultas/consulta-hecho-productivo.typeorm';
import { RepositorioCosechaTypeOrm } from './infraestructura/persistencia/repositorios/repositorio-cosecha.typeorm';
import { ConsultaCosechaTypeOrm } from './infraestructura/persistencia/consultas/consulta-cosecha.typeorm';
import { RepositorioEntregaTypeOrm } from './infraestructura/persistencia/repositorios/repositorio-entrega.typeorm';
import { ConsultaEntregaTypeOrm } from './infraestructura/persistencia/consultas/consulta-entrega.typeorm';
import {
    AdaptadorValidadorEmpleadoCosecha,
    AdaptadorValidadorUnidadCanonica,
    AdaptadorServicioHechosCosechasReal,
    AdaptadorValidadorTerritorioCosecha,
    AdaptadorValidadorContextoProductivoCosecha,
    AdaptadorServicioEntradaExistencias,
    AdaptadorValidadorDestinoTercero,
} from './infraestructura/adaptadores';

@Module({
    imports: [PersonalModule],
    controllers: [HechosProductivosControlador, CosechasControlador, EntregasControlador],
    providers: [
        RegistrarHechoProductivoCasoUso,
        ConfirmarHechoProductivoCasoUso,
        CorregirHechoProductivoCasoUso,
        AnularHechoProductivoCasoUso,
        ConsultarHechosProductivosCasoUso,
        ProveerHechosConfirmadosLiquidacionServicio,
        RegistrarCosechaCasoUso,
        RegistrarPesajeCosechaCasoUso,
        ConsultarCosechasCasoUso,
        DestinarLineaAlmacenamientoCasoUso,
        RegistrarEntregaDespachoCasoUso,
        RegistrarRecepcionConciliacionCasoUso,
        ConsultarEntregasCasoUso,
        {
            provide: REPOSITORIO_HECHO_PRODUCTIVO,
            useClass: RepositorioHechoProductivoTypeOrm,
        },
        {
            provide: CONSULTA_HECHO_PRODUCTIVO,
            useClass: ConsultaHechoProductivoTypeOrm,
        },
        {
            provide: REPOSITORIO_COSECHA,
            useClass: RepositorioCosechaTypeOrm,
        },
        {
            provide: CONSULTA_COSECHA,
            useClass: ConsultaCosechaTypeOrm,
        },
        {
            provide: REPOSITORIO_ENTREGA,
            useClass: RepositorioEntregaTypeOrm,
        },
        {
            provide: CONSULTA_ENTREGA,
            useClass: ConsultaEntregaTypeOrm,
        },
        {
            provide: SERVICIO_ENTRADA_EXISTENCIAS,
            useClass: AdaptadorServicioEntradaExistencias,
        },
        {
            provide: VALIDADOR_DESTINO_TERCERO,
            useClass: AdaptadorValidadorDestinoTercero,
        },
        {
            provide: VALIDADOR_EMPLEADO_COSECHA,
            useClass: AdaptadorValidadorEmpleadoCosecha,
        },
        {
            provide: VALIDADOR_UNIDAD_CANONICA,
            useFactory: () => new AdaptadorValidadorUnidadCanonica(),
        },
        {
            provide: VALIDADOR_TERRITORIO_COSECHA,
            useClass: AdaptadorValidadorTerritorioCosecha,
        },
        {
            provide: VALIDADOR_CONTEXTO_PRODUCTIVO_COSECHA,
            useClass: AdaptadorValidadorContextoProductivoCosecha,
        },
        {
            provide: PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO,
            useExisting: ProveerHechosConfirmadosLiquidacionServicio,
        },
        AdaptadorServicioHechosCosechasReal,
    ],
    exports: [PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO, AdaptadorServicioHechosCosechasReal],
})
export class CosechasModule {}
