import { IdentificadorUuid } from '../../../../comun/dominio';
import { Campana } from '../agregados/campana';

export const REPOSITORIO_CAMPANAS = Symbol('REPOSITORIO_CAMPANAS');
export const TOKEN_REPOSITORIO_CAMPANAS = REPOSITORIO_CAMPANAS;

export interface RepositorioCampanas {
    guardar(campana: Campana): Promise<void>;
    buscarPorId(id: IdentificadorUuid): Promise<Campana | null>;
    buscarPorIdYEmpresa(id: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Campana | null>;
    existeNombreEnEmpresa(
        nombreNormalizado: string,
        empresaId: IdentificadorUuid,
        excluirId?: IdentificadorUuid,
    ): Promise<boolean>;
}
