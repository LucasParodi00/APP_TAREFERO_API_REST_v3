import { IdentificadorUuid } from '../../../../comun/dominio';
import { ConfiguracionRemuneracion } from '../agregados/configuracion-remuneracion';
import { TarifaRemuneracion } from '../agregados/tarifa-remuneracion';

export const REPOSITORIO_REMUNERACIONES = Symbol('REPOSITORIO_REMUNERACIONES');

export interface RepositorioRemuneraciones {
    guardarConfiguracion(configuracion: ConfiguracionRemuneracion): Promise<void>;
    buscarConfiguracionPorEmpleado(
        empresaId: IdentificadorUuid,
        empleadoId: IdentificadorUuid,
    ): Promise<ConfiguracionRemuneracion | null>;
    guardarTarifa(tarifa: TarifaRemuneracion): Promise<void>;
    buscarTarifaPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<TarifaRemuneracion | null>;
    listarTarifasActivas(empresaId: IdentificadorUuid): Promise<TarifaRemuneracion[]>;
}
