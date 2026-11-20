import { IdentificadorUuid } from '../../../../comun/dominio';
import { Cuadrilla } from '../agregados/cuadrilla';
import { CodigoCuadrilla } from '../objetos-valor/codigo-cuadrilla.vo';

export const REPOSITORIO_CUADRILLAS = Symbol('REPOSITORIO_CUADRILLAS');

export interface RepositorioCuadrillas {
    guardar(cuadrilla: Cuadrilla): Promise<void>;
    buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Cuadrilla | null>;
    buscarPorCodigo(empresaId: IdentificadorUuid, codigo: CodigoCuadrilla): Promise<Cuadrilla | null>;
    obtenerUltimoOrdinal(empresaId: IdentificadorUuid): Promise<number>;
}
