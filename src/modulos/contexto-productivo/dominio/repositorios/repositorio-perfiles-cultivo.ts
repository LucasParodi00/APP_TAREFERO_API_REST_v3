import { IdentificadorUuid } from '../../../../comun/dominio';
import { PerfilCultivo } from '../agregados/perfil-cultivo';
import { VersionPerfilCultivo } from '../entidades/version-perfil-cultivo';

export const TOKEN_REPOSITORIO_PERFILES_CULTIVO = Symbol('TOKEN_REPOSITORIO_PERFILES_CULTIVO');

export interface RepositorioPerfilesCultivo {
    guardar(perfil: PerfilCultivo): Promise<void>;
    buscarPorId(id: IdentificadorUuid): Promise<PerfilCultivo | null>;
    buscarPorIdParaActualizar(id: IdentificadorUuid): Promise<PerfilCultivo | null>;
    buscarVersion(versionId: IdentificadorUuid): Promise<VersionPerfilCultivo | null>;
}
