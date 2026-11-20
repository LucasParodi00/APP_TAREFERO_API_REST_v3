import { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { EstadoCultivo } from '../../dominio/enumeraciones';
import { CultivoDetalleLectura, CultivoResumenLectura } from '../modelos-lectura';

export const TOKEN_CONSULTA_CULTIVOS = Symbol('TOKEN_CONSULTA_CULTIVOS');

export interface FiltrosConsultaCultivos {
    estado?: EstadoCultivo;
    terminoBusqueda?: string;
}

export interface ConsultaCultivos {
    listar(criterios: CriteriosPaginacion, filtros?: FiltrosConsultaCultivos): Promise<ResultadoPaginado<CultivoResumenLectura>>;
    consultarPorId(id: string): Promise<CultivoDetalleLectura | null>;
}
