import { Module } from '@nestjs/common';
import { TiposLaborController } from './presentacion/controladores/tipos-labor.controller';
import { OrdenesLaborController } from './presentacion/controladores/ordenes-labor.controller';
import { EjecucionesLaborController } from './presentacion/controladores/ejecuciones-labor.controller';
import {
    CrearTipoLaborCasoUso,
    ModificarTipoLaborCasoUso,
    InactivarTipoLaborCasoUso,
    ActivarTipoLaborCasoUso,
    ObtenerTipoLaborPorIdCasoUso,
    ListarTiposLaborCasoUso,
    CrearOrdenLaborCasoUso,
    PlanificarOrdenLaborCasoUso,
    ModificarOrdenLaborCasoUso,
    CompletarOrdenLaborCasoUso,
    CancelarOrdenLaborCasoUso,
    ConsultarOrdenLaborCasoUso,
    ListarOrdenesLaborCasoUso,
    IniciarEjecucionLaborCasoUso,
    RegistrarParticipacionLaborCasoUso,
    DeclararConsumosYEvidenciasCasoUso,
    CambiarEstadoOperativoEjecucionCasoUso,
    ConsultarEjecucionLaborCasoUso,
    ListarEjecucionesLaborCasoUso,
    ConfirmarEjecucionLaborCasoUso,
    PrepararCorreccionEjecucionCasoUso,
    ModificarVersionEnPreparacionCasoUso,
    ConfirmarCorreccionEjecucionCasoUso,
    AnularEjecucionLaborCasoUso,
} from './aplicacion/casos-uso';
import {
    TOKEN_TIPO_LABOR_REPOSITORIO,
    TOKEN_PROVEEDOR_UNIDADES,
    TOKEN_ORDEN_LABOR_REPOSITORIO,
    TOKEN_EJECUCION_LABOR_REPOSITORIO,
    TOKEN_PROVEEDOR_CAMPANIAS,
    TOKEN_PROVEEDOR_TERRITORIO,
    TOKEN_PROVEEDOR_PERSONAL,
    TOKEN_PROVEEDOR_OBSERVACIONES,
    TOKEN_PROVEEDOR_INVENTARIO,
} from './aplicacion/puertos';
import { TipoLaborTypeOrmRepositorio } from './infraestructura/persistencia/repositorios/tipo-labor-typeorm.repositorio';
import { OrdenLaborTypeOrmRepositorio } from './infraestructura/persistencia/repositorios/orden-labor-typeorm.repositorio';
import { EjecucionLaborTypeOrmRepositorio } from './infraestructura/persistencia/repositorios/ejecucion-labor-typeorm.repositorio';
import { ProveedorUnidadesLocalAdaptador } from './infraestructura/adaptadores/proveedor-unidades-local.adaptador';
import { ProveedorCampaniasAdaptador } from './infraestructura/adaptadores/proveedor-campanias.adaptador';
import { ProveedorTerritorioAdaptador } from './infraestructura/adaptadores/proveedor-territorio.adaptador';
import { ProveedorPersonalAdaptador } from './infraestructura/adaptadores/proveedor-personal.adaptador';
import { ProveedorObservacionesAdaptador } from './infraestructura/adaptadores/proveedor-observaciones.adaptador';
import { ProveedorInventarioAdaptador } from './infraestructura/adaptadores/proveedor-inventario.adaptador';
import { ResolvedorCampaniaLabor } from './dominio/servicios/resolvedor-campania-labor.servicio';

@Module({
    imports: [],
    controllers: [TiposLaborController, OrdenesLaborController, EjecucionesLaborController],
    providers: [
        ResolvedorCampaniaLabor,
        CrearTipoLaborCasoUso,
        ModificarTipoLaborCasoUso,
        InactivarTipoLaborCasoUso,
        ActivarTipoLaborCasoUso,
        ObtenerTipoLaborPorIdCasoUso,
        ListarTiposLaborCasoUso,
        CrearOrdenLaborCasoUso,
        PlanificarOrdenLaborCasoUso,
        ModificarOrdenLaborCasoUso,
        CompletarOrdenLaborCasoUso,
        CancelarOrdenLaborCasoUso,
        ConsultarOrdenLaborCasoUso,
        ListarOrdenesLaborCasoUso,
        IniciarEjecucionLaborCasoUso,
        RegistrarParticipacionLaborCasoUso,
        DeclararConsumosYEvidenciasCasoUso,
        CambiarEstadoOperativoEjecucionCasoUso,
        ConsultarEjecucionLaborCasoUso,
        ListarEjecucionesLaborCasoUso,
        ConfirmarEjecucionLaborCasoUso,
        PrepararCorreccionEjecucionCasoUso,
        ModificarVersionEnPreparacionCasoUso,
        ConfirmarCorreccionEjecucionCasoUso,
        AnularEjecucionLaborCasoUso,
        {
            provide: TOKEN_TIPO_LABOR_REPOSITORIO,
            useClass: TipoLaborTypeOrmRepositorio,
        },
        {
            provide: TOKEN_ORDEN_LABOR_REPOSITORIO,
            useClass: OrdenLaborTypeOrmRepositorio,
        },
        {
            provide: TOKEN_EJECUCION_LABOR_REPOSITORIO,
            useClass: EjecucionLaborTypeOrmRepositorio,
        },
        {
            provide: TOKEN_PROVEEDOR_UNIDADES,
            useFactory: () => new ProveedorUnidadesLocalAdaptador(),
        },
        {
            provide: TOKEN_PROVEEDOR_CAMPANIAS,
            useClass: ProveedorCampaniasAdaptador,
        },
        {
            provide: TOKEN_PROVEEDOR_TERRITORIO,
            useClass: ProveedorTerritorioAdaptador,
        },
        {
            provide: TOKEN_PROVEEDOR_PERSONAL,
            useClass: ProveedorPersonalAdaptador,
        },
        {
            provide: TOKEN_PROVEEDOR_OBSERVACIONES,
            useClass: ProveedorObservacionesAdaptador,
        },
        {
            provide: TOKEN_PROVEEDOR_INVENTARIO,
            useClass: ProveedorInventarioAdaptador,
        },
    ],
    exports: [
        TOKEN_TIPO_LABOR_REPOSITORIO,
        TOKEN_ORDEN_LABOR_REPOSITORIO,
        TOKEN_EJECUCION_LABOR_REPOSITORIO,
        TOKEN_PROVEEDOR_UNIDADES,
        TOKEN_PROVEEDOR_CAMPANIAS,
        TOKEN_PROVEEDOR_TERRITORIO,
        TOKEN_PROVEEDOR_PERSONAL,
        TOKEN_PROVEEDOR_OBSERVACIONES,
        TOKEN_PROVEEDOR_INVENTARIO,
        CrearTipoLaborCasoUso,
        ModificarTipoLaborCasoUso,
        InactivarTipoLaborCasoUso,
        ActivarTipoLaborCasoUso,
        ObtenerTipoLaborPorIdCasoUso,
        ListarTiposLaborCasoUso,
        CrearOrdenLaborCasoUso,
        PlanificarOrdenLaborCasoUso,
        ModificarOrdenLaborCasoUso,
        CompletarOrdenLaborCasoUso,
        CancelarOrdenLaborCasoUso,
        ConsultarOrdenLaborCasoUso,
        ListarOrdenesLaborCasoUso,
        IniciarEjecucionLaborCasoUso,
        RegistrarParticipacionLaborCasoUso,
        DeclararConsumosYEvidenciasCasoUso,
        CambiarEstadoOperativoEjecucionCasoUso,
        ConsultarEjecucionLaborCasoUso,
        ListarEjecucionesLaborCasoUso,
        ConfirmarEjecucionLaborCasoUso,
        PrepararCorreccionEjecucionCasoUso,
        ModificarVersionEnPreparacionCasoUso,
        ConfirmarCorreccionEjecucionCasoUso,
        AnularEjecucionLaborCasoUso,
    ],
})
export class LaboresModule {}
