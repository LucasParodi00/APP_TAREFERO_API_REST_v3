import { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { EstadoVariedad } from '../../dominio/enumeraciones';
import { VariedadDetalleLectura, VariedadResumenLectura } from '../modelos-lectura';

export const TOKEN_CONSULTA_VARIEDADES = Symbol('TOKEN_CONSULTA_VARIEDADES');

export interface FiltrosConsultaVariedades {
    cultivoId?: string;
    estado?: EstadoVariedad;
    terminoBusqueda?: string;
}

export interface ConsultaVariedades {
    listar(
        criterios: CriteriosPaginacion,
        filtros?: FiltrosConsultaVariedades,
    ): Promise<ResultadoPaginado<VariedadResumenLectura>>;
    consultarPorId(id: string): Promise<VariedadDetalleLectura | null>;
}
