import { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import {
    CuadrillaResumenLectura,
    CuadrillaDetalleLectura,
    ComposicionCuadrillaLectura,
    ResponsabilidadCuadrillaLectura,
} from '../modelos-lectura/cuadrilla-lectura';

export const CONSULTA_CUADRILLAS = Symbol('CONSULTA_CUADRILLAS');

export interface FiltrosListadoCuadrillas {
    estado?: string;
    capatazId?: string;
    terminoBusqueda?: string;
}

export interface ConsultaCuadrillas {
    listar(
        empresaId: string,
        criterios: CriteriosPaginacion,
        filtros?: FiltrosListadoCuadrillas,
    ): Promise<ResultadoPaginado<CuadrillaResumenLectura>>;

    buscarDetallePorId(empresaId: string, id: string): Promise<CuadrillaDetalleLectura | null>;

    obtenerComposicion(empresaId: string, id: string): Promise<ComposicionCuadrillaLectura | null>;

    listarHistoriaResponsables(empresaId: string, cuadrillaId: string): Promise<ResponsabilidadCuadrillaLectura[]>;
}
