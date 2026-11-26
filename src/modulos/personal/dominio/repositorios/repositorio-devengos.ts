import { IdentificadorUuid } from '../../../../comun/dominio';
import { DevengoBruto } from '../agregados/devengo-bruto';

export const REPOSITORIO_DEVENGOS = Symbol('REPOSITORIO_DEVENGOS');

export interface RepositorioDevengos {
    guardar(devengo: DevengoBruto): Promise<void>;
    buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<DevengoBruto | null>;
    buscarPorEmpleadoYPeriodo(
        empresaId: IdentificadorUuid,
        empleadoId: IdentificadorUuid,
        periodo: string,
    ): Promise<DevengoBruto | null>;
    listarPorEmpleado(empresaId: IdentificadorUuid, empleadoId: IdentificadorUuid): Promise<DevengoBruto[]>;
}
