import { AsignacionTerritorialCapataz } from '../asignaciones-territoriales/asignacion-territorial-capataz.entidad';

export const REPOSITORIO_ASIGNACIONES_TERRITORIALES = Symbol('REPOSITORIO_ASIGNACIONES_TERRITORIALES');

export interface RepositorioAsignacionesTerritoriales {
    guardar(asignacion: AsignacionTerritorialCapataz): Promise<void>;
    buscarPorId(id: string, empresaId: string): Promise<AsignacionTerritorialCapataz | null>;
    buscarPorCuentaYChacra(
        cuentaEmpresaId: string,
        chacraId: string,
        empresaId: string,
    ): Promise<AsignacionTerritorialCapataz | null>;
}
