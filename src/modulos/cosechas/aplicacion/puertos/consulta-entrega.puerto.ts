import { EntregaDetalleLectura, ResultadoPaginadoEntregas } from '../modelos-lectura/entrega.modelos-lectura';
import { EstadoEntrega } from '../../dominio/enumeraciones/estado-entrega.enum';

export const CONSULTA_ENTREGA = Symbol('CONSULTA_ENTREGA');

export interface FiltrosListarEntregas {
    empresaId: string;
    destinoTerceroId?: string;
    estado?: EstadoEntrega;
    limite: number;
    desplazamiento: number;
}

export interface ConsultaEntregaPuerto {
    listarPaginado(filtros: FiltrosListarEntregas): Promise<ResultadoPaginadoEntregas>;
    obtenerDetallePorId(id: string, empresaId: string): Promise<EntregaDetalleLectura | null>;
}
