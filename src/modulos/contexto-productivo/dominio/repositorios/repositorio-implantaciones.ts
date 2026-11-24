import { IdentificadorUuid } from '../../../../comun/dominio';
import { Implantacion } from '../agregados/implantacion';

export const REPOSITORIO_IMPLANTACIONES = Symbol('REPOSITORIO_IMPLANTACIONES');
export const TOKEN_REPOSITORIO_IMPLANTACIONES = REPOSITORIO_IMPLANTACIONES;

export interface RepositorioImplantaciones {
    guardar(implantacion: Implantacion): Promise<void>;
    buscarPorId(id: IdentificadorUuid): Promise<Implantacion | null>;
    buscarPorIdYEmpresa(id: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Implantacion | null>;
    listarActivasPorLote(loteId: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Implantacion[]>;
    buscarActivaPorSector(
        loteId: IdentificadorUuid,
        sectorNormalizado: string,
        empresaId: IdentificadorUuid,
    ): Promise<Implantacion | null>;
}
