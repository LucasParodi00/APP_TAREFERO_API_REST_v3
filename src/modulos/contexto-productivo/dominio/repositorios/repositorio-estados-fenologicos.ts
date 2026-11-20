import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoFenologico } from '../agregados/estado-fenologico';
import { CodigoEstadoFenologico, OrdenEstadoFenologico } from '../objetos-valor';

export const TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS = Symbol('TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS');

export interface RepositorioEstadosFenologicos {
    guardar(estado: EstadoFenologico): Promise<void>;
    guardarMuchos(estados: EstadoFenologico[]): Promise<void>;
    buscarPorId(id: IdentificadorUuid): Promise<EstadoFenologico | null>;
    buscarPorEmpresaYCultivo(empresaId: IdentificadorUuid, cultivoId: IdentificadorUuid): Promise<EstadoFenologico[]>;
    buscarPorCodigo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
        codigo: CodigoEstadoFenologico,
    ): Promise<EstadoFenologico | null>;
    buscarPorOrden(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
        orden: OrdenEstadoFenologico,
    ): Promise<EstadoFenologico | null>;
}
