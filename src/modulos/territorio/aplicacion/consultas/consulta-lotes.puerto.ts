import type { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import type { EstadoLote, CondicionGeometricaLote } from '../../dominio/enumeraciones';
import type { LoteDetalleLectura, LoteResumenLectura, VersionGeometricaLectura } from '../modelos-lectura';
import type { LotePublico } from '../puertos/resolvedor-lote-publico.puerto';

export const TOKEN_CONSULTA_LOTES = Symbol('ConsultaLotes');

export interface FiltrosListadoLotes {
    empresaId: string;
    chacraId?: string;
    chacraIdsPermitidas?: string[];
    estado?: EstadoLote;
    condicionGeometrica?: CondicionGeometricaLote;
}

export interface ConsultaLotes {
    obtenerPorId(id: string, empresaId: string): Promise<LoteDetalleLectura | null>;
    listar(filtros: FiltrosListadoLotes, paginacion: CriteriosPaginacion): Promise<ResultadoPaginado<LoteResumenLectura>>;
    obtenerVersionesGeometricas(loteId: string, empresaId: string): Promise<VersionGeometricaLectura[]>;
    contarLotesActivosPorChacra(chacraId: string, empresaId: string): Promise<number>;
    resolverPublicoPorId(loteId: string): Promise<LotePublico | null>;
}
