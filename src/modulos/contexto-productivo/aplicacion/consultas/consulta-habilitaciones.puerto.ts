import { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { EstadoHabilitacion } from '../../dominio/enumeraciones';
import { HabilitacionCultivoLectura, HabilitacionVariedadLectura } from '../modelos-lectura';

export const TOKEN_CONSULTA_HABILITACIONES = Symbol('TOKEN_CONSULTA_HABILITACIONES');

export interface FiltrosConsultaHabilitacionesCultivo {
    empresaId: string;
    estado?: EstadoHabilitacion;
}

export interface FiltrosConsultaHabilitacionesVariedad {
    empresaId: string;
    cultivoId?: string;
    estado?: EstadoHabilitacion;
}

export interface ConsultaHabilitaciones {
    listarCultivosHabilitados(
        criterios: CriteriosPaginacion,
        filtros: FiltrosConsultaHabilitacionesCultivo,
    ): Promise<ResultadoPaginado<HabilitacionCultivoLectura>>;

    listarVariedadesHabilitadas(
        criterios: CriteriosPaginacion,
        filtros: FiltrosConsultaHabilitacionesVariedad,
    ): Promise<ResultadoPaginado<HabilitacionVariedadLectura>>;
}
