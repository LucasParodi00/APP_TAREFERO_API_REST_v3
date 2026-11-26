import { HechoProductivoDetalleLectura, ResultadoPaginadoHechos } from '../modelos-lectura/hecho-productivo.modelos-lectura';
import { EstadoConfirmacionHecho } from '../../dominio/enumeraciones/estado-confirmacion-hecho.enum';

export const CONSULTA_HECHO_PRODUCTIVO = Symbol('CONSULTA_HECHO_PRODUCTIVO');

export interface FiltrosListarHechos {
    empresaId: string;
    empleadoId?: string;
    origenCosechaProduccionId?: string;
    estadoConfirmacion?: EstadoConfirmacionHecho;
    limite: number;
    desplazamiento: number;
}

export interface ConsultaHechoProductivoPuerto {
    listarPaginado(filtros: FiltrosListarHechos): Promise<ResultadoPaginadoHechos>;
    obtenerDetallePorId(id: string, empresaId: string): Promise<HechoProductivoDetalleLectura | null>;
}
