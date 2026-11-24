import { IdentificadorUuid } from '../../../../comun/dominio';
import { HabilitacionCultivoEmpresa } from '../agregados/habilitacion-cultivo-empresa';

export const TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO = Symbol('TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO');

export interface RepositorioHabilitacionesCultivo {
    guardar(habilitacion: HabilitacionCultivoEmpresa): Promise<void>;
    buscarPorId?(id: IdentificadorUuid): Promise<HabilitacionCultivoEmpresa | null>;
    buscarPorEmpresaYCultivo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
    ): Promise<HabilitacionCultivoEmpresa | null>;
}
