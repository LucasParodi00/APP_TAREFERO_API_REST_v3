import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PersistenciaModule } from './comun/infraestructura';
import { PersonalModule } from './modulos/personal/personal.module';
import { TerritorioModule } from './modulos/territorio/territorio.module';
import { ObservacionesModule } from './modulos/observaciones/observaciones.module';
import { ContextoProductivoModule } from './modulos/contexto-productivo/contexto-productivo.module';
import { EmpresasModule } from './modulos/empresas/empresas.module';
import { LaboresModule } from './modulos/labores/labores.module';
import { CosechasModule } from './modulos/cosechas/cosechas.module';

@Module({
    imports: [
        PersistenciaModule,
        EmpresasModule,
        PersonalModule,
        TerritorioModule,
        ObservacionesModule,
        ContextoProductivoModule,
        LaboresModule,
        CosechasModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
