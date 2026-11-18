import { Global, Module, OnModuleDestroy, Provider } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { crearDataSource } from './configuracion-typeorm';
import { UNIDAD_TRANSACCIONAL } from '../../aplicacion/puertos/unidad-transaccional.puerto';
import { UnidadTransaccionalTypeOrm } from './unidad-transaccional.typeorm';
import { EJECUTOR_IDEMPOTENTE, LIMPIADOR_IDEMPOTENCIA } from '../../aplicacion/puertos/ejecutor-idempotente.puerto';
import { EjecutorIdempotenteTypeOrm } from './ejecutor-idempotente.typeorm';

const proveedorDataSource: Provider = {
    provide: DataSource,
    useFactory: async (): Promise<DataSource> => {
        const dataSource = crearDataSource();
        if (!dataSource.isInitialized) {
            await dataSource.initialize();
        }
        return dataSource;
    },
};

const proveedorUnidadTransaccional: Provider = {
    provide: UNIDAD_TRANSACCIONAL,
    useFactory: (dataSource: DataSource): UnidadTransaccionalTypeOrm => {
        return new UnidadTransaccionalTypeOrm(dataSource);
    },
    inject: [DataSource],
};

const proveedorEjecutorIdempotente: Provider = {
    provide: EJECUTOR_IDEMPOTENTE,
    useFactory: (dataSource: DataSource, unidadTransaccional: UnidadTransaccionalTypeOrm): EjecutorIdempotenteTypeOrm => {
        return new EjecutorIdempotenteTypeOrm(dataSource, unidadTransaccional);
    },
    inject: [DataSource, UNIDAD_TRANSACCIONAL],
};

const proveedorLimpiadorIdempotencia: Provider = {
    provide: LIMPIADOR_IDEMPOTENCIA,
    useExisting: EJECUTOR_IDEMPOTENTE,
};

@Global()
@Module({
    providers: [proveedorDataSource, proveedorUnidadTransaccional, proveedorEjecutorIdempotente, proveedorLimpiadorIdempotencia],
    exports: [DataSource, UNIDAD_TRANSACCIONAL, EJECUTOR_IDEMPOTENTE, LIMPIADOR_IDEMPOTENCIA],
})
export class PersistenciaModule implements OnModuleDestroy {
    constructor(private readonly dataSource: DataSource) {}

    async onModuleDestroy(): Promise<void> {
        if (this.dataSource.isInitialized) {
            await this.dataSource.destroy();
        }
    }
}
