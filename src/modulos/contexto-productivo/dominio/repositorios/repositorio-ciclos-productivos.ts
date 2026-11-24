import { IdentificadorUuid } from '../../../../comun/dominio';
import { CicloProductivo } from '../entidades/ciclo-productivo';

export const REPOSITORIO_CICLOS_PRODUCTIVOS = Symbol('REPOSITORIO_CICLOS_PRODUCTIVOS');
export const TOKEN_REPOSITORIO_CICLOS_PRODUCTIVOS = REPOSITORIO_CICLOS_PRODUCTIVOS;

export interface RepositorioCiclosProductivos {
    guardar(ciclo: CicloProductivo): Promise<void>;
    buscarPorId(id: IdentificadorUuid): Promise<CicloProductivo | null>;
    buscarActivoPorImplantacion(implantacionId: IdentificadorUuid): Promise<CicloProductivo | null>;
    listarPorCampana(campanaId: IdentificadorUuid): Promise<CicloProductivo[]>;
}
