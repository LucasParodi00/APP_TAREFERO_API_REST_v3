import { IdentificadorUuid } from '../../../../comun/dominio';
import { Variedad } from '../agregados/variedad';
import { CodigoVariedad } from '../objetos-valor';

export const TOKEN_REPOSITORIO_VARIEDADES = Symbol('TOKEN_REPOSITORIO_VARIEDADES');

export interface RepositorioVariedades {
    guardar(variedad: Variedad): Promise<void>;
    buscarPorId(id: IdentificadorUuid): Promise<Variedad | null>;
    buscarPorCodigo(cultivoId: IdentificadorUuid, codigo: CodigoVariedad): Promise<Variedad | null>;
    buscarPorNombreNormalizado(cultivoId: IdentificadorUuid, nombreNormalizado: string): Promise<Variedad | null>;
    tieneReferenciasHistoricas(id: IdentificadorUuid): Promise<boolean>;
}
