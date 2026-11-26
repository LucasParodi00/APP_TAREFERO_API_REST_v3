import { EntregaCosecha } from '../../dominio/agregados/entrega-cosecha';

export const REPOSITORIO_ENTREGA = Symbol('REPOSITORIO_ENTREGA');

export interface RepositorioEntregaPuerto {
    guardar(entrega: EntregaCosecha): Promise<void>;
    buscarPorId(id: string): Promise<EntregaCosecha | null>;
    buscarPorIdYEmpresa(id: string, empresaId: string): Promise<EntregaCosecha | null>;
}
