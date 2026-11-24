import { IdentificadorUuid } from '../../../../comun/dominio';
import { HabilitacionVariedadEmpresa } from '../agregados/habilitacion-variedad-empresa';

export const TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD = Symbol('TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD');

export interface RepositorioHabilitacionesVariedad {
    guardar(habilitacion: HabilitacionVariedadEmpresa): Promise<void>;
    buscarPorId?(id: IdentificadorUuid): Promise<HabilitacionVariedadEmpresa | null>;
    buscarPorEmpresaYVariedad(
        empresaId: IdentificadorUuid,
        variedadId: IdentificadorUuid,
    ): Promise<HabilitacionVariedadEmpresa | null>;
}
