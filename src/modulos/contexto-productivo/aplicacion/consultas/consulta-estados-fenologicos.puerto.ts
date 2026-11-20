import { EstadoFenologicoEntidad } from '../../dominio/enumeraciones';
import { EstadoFenologicoLectura } from '../modelos-lectura';

export const TOKEN_CONSULTA_ESTADOS_FENOLOGICOS = Symbol('TOKEN_CONSULTA_ESTADOS_FENOLOGICOS');

export interface FiltrosConsultaEstadosFenologicos {
    empresaId: string;
    cultivoId: string;
    estado?: EstadoFenologicoEntidad;
}

export interface ConsultaEstadosFenologicos {
    listarPorCultivo(filtros: FiltrosConsultaEstadosFenologicos): Promise<EstadoFenologicoLectura[]>;
    consultarPorId(empresaId: string, id: string): Promise<EstadoFenologicoLectura | null>;
}
