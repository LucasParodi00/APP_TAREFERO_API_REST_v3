import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PersistenciaModule } from './comun/infraestructura';
import { PersonalModule } from './modulos/personal/personal.module';
import { TerritorioModule } from './modulos/territorio/territorio.module';
import { ObservacionesModule } from './modulos/observaciones/observaciones.module';
import { ContextoProductivoModule } from './modulos/contexto-productivo/contexto-productivo.module';

@Module({
    imports: [PersistenciaModule, PersonalModule, TerritorioModule, ObservacionesModule, ContextoProductivoModule],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
