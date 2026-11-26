import { TipoLabor } from '../../dominio/entidades/tipo-labor.entidad';
import { EstadoTipoLabor } from '../../dominio/enumeraciones/estado-tipo-labor.enum';

export const TOKEN_TIPO_LABOR_REPOSITORIO = Symbol('TOKEN_TIPO_LABOR_REPOSITORIO');

export interface FiltroListarTiposLabor {
    estado?: EstadoTipoLabor;
    limite?: number;
    desplazamiento?: number;
}

export interface ResultadoPaginadoTiposLabor {
    elementos: TipoLabor[];
    total: number;
    limite: number;
    desplazamiento: number;
}

export interface TipoLaborRepositorioPuerto {
    guardar(tipo: TipoLabor): Promise<void>;
    obtenerPorId(empresaId: string, id: string): Promise<TipoLabor | null>;
    buscarPorCodigo(empresaId: string, codigo: string): Promise<TipoLabor | null>;
    buscarPorNombre(empresaId: string, nombre: string): Promise<TipoLabor | null>;
    listar(empresaId: string, filtro?: FiltroListarTiposLabor): Promise<ResultadoPaginadoTiposLabor>;
}
