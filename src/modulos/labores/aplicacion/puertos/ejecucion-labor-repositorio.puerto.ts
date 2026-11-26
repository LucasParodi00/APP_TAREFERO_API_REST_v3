import { EjecucionLabor } from '../../dominio/entidades/ejecucion-labor.entidad';
import { EstadoEjecucionLabor } from '../../dominio/enumeraciones/estado-ejecucion-labor.enum';

export const TOKEN_EJECUCION_LABOR_REPOSITORIO = Symbol('TOKEN_EJECUCION_LABOR_REPOSITORIO');

export interface FiltroListarEjecucionesLabor {
    campaniaId?: string;
    estado?: EstadoEjecucionLabor;
    chacraId?: string;
    loteId?: string;
    tipoLaborId?: string;
    ordenLaborId?: string;
    limite?: number;
    desplazamiento?: number;
}

export interface ResultadoPaginadoEjecucionesLabor {
    elementos: EjecucionLabor[];
    total: number;
    limite: number;
    desplazamiento: number;
}

export interface EjecucionLaborRepositorioPuerto {
    guardar(ejecucion: EjecucionLabor): Promise<void>;
    obtenerPorId(empresaId: string, id: string): Promise<EjecucionLabor | null>;
    listar(empresaId: string, filtro?: FiltroListarEjecucionesLabor): Promise<ResultadoPaginadoEjecucionesLabor>;
}
