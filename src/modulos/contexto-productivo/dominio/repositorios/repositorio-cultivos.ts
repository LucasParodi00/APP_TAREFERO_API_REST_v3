import { IdentificadorUuid } from '../../../../comun/dominio';
import { Cultivo } from '../agregados/cultivo';
import { CodigoCultivo } from '../objetos-valor';

export const TOKEN_REPOSITORIO_CULTIVOS = Symbol('TOKEN_REPOSITORIO_CULTIVOS');

export interface RepositorioCultivos {
    guardar(cultivo: Cultivo): Promise<void>;
    buscarPorId(id: IdentificadorUuid): Promise<Cultivo | null>;
    buscarPorCodigo(codigo: CodigoCultivo): Promise<Cultivo | null>;
    buscarPorNombreNormalizado(nombreNormalizado: string): Promise<Cultivo | null>;
    tieneReferenciasHistoricas(id: IdentificadorUuid): Promise<boolean>;
}
