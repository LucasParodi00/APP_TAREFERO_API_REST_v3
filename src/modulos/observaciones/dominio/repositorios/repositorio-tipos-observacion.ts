import { TipoObservacion } from '../agregados/tipo-observacion';

export interface RepositorioTiposObservacion {
    guardar(tipo: TipoObservacion): Promise<void>;
    obtenerPorId(id: string, empresaId: string): Promise<TipoObservacion | null>;
    buscarPorNombre(nombre: string, empresaId: string): Promise<TipoObservacion | null>;
    listarPorEmpresa(empresaId: string, soloActivos?: boolean): Promise<TipoObservacion[]>;
}
