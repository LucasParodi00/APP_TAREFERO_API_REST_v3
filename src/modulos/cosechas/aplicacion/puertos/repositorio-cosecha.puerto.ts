import { Cosecha } from '../../dominio/agregados/cosecha';

export const REPOSITORIO_COSECHA = Symbol('REPOSITORIO_COSECHA');

export interface RepositorioCosechaPuerto {
    guardar(cosecha: Cosecha): Promise<void>;
    buscarPorId(id: string): Promise<Cosecha | null>;
    buscarPorIdYEmpresa(id: string, empresaId: string): Promise<Cosecha | null>;
    buscarPorLineaId(lineaId: string, empresaId: string): Promise<Cosecha | null>;
}
