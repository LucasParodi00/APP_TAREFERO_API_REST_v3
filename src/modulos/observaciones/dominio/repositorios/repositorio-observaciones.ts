import { Observacion } from '../agregados/observacion';

export interface RepositorioObservaciones {
    guardar(observacion: Observacion): Promise<void>;
    obtenerPorId(id: string, empresaId: string): Promise<Observacion | null>;
}
