import { OrdenLabor } from '../../dominio/entidades/orden-labor.entidad';
import { EstadoOrdenLabor } from '../../dominio/enumeraciones/estado-orden-labor.enum';

export const TOKEN_ORDEN_LABOR_REPOSITORIO = Symbol('TOKEN_ORDEN_LABOR_REPOSITORIO');

export interface FiltroListarOrdenesLabor {
    campaniaId?: string;
    estado?: EstadoOrdenLabor;
    loteId?: string;
    chacraId?: string;
    tipoLaborId?: string;
    limite?: number;
    desplazamiento?: number;
}

export interface ResultadoPaginadoOrdenesLabor {
    elementos: OrdenLabor[];
    total: number;
    limite: number;
    desplazamiento: number;
}

export interface OrdenLaborRepositorioPuerto {
    guardar(orden: OrdenLabor): Promise<void>;
    obtenerPorId(empresaId: string, id: string): Promise<OrdenLabor | null>;
    listar(empresaId: string, filtro?: FiltroListarOrdenesLabor): Promise<ResultadoPaginadoOrdenesLabor>;
}
