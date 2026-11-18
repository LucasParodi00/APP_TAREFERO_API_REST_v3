import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';

export const CONSULTA_ASIGNACIONES_TERRITORIALES = Symbol('CONSULTA_ASIGNACIONES_TERRITORIALES');

export interface AsignacionTerritorialLectura {
    id: string;
    empresaId: string;
    cuentaEmpresaId: string;
    chacraId: string;
    estado: EstadoAsignacionTerritorial;
    version: number;
    creadoEn: Date;
    actualizadoEn: Date;
}

export type CampoOrdenAsignacion = 'creadoEn' | 'actualizadoEn' | 'estado';
export type DireccionOrden = 'ASC' | 'DESC';

export interface FiltrosListarAsignacionesTerritoriales {
    limite: number;
    desplazamiento: number;
    cuentaEmpresaId?: string;
    chacraId?: string;
    estado?: EstadoAsignacionTerritorial;
    ordenarPor?: CampoOrdenAsignacion;
    direccionOrden?: DireccionOrden;
}

export interface PaginacionAsignacionesLectura {
    limite: number;
    desplazamiento: number;
    total: number;
}

export interface ResultadoListadoAsignacionesTerritoriales {
    datos: AsignacionTerritorialLectura[];
    paginacion: PaginacionAsignacionesLectura;
}

export interface AlcanceTerritorialCapataz {
    chacras: string[];
}

export interface ConsultaAsignacionesTerritoriales {
    consultarPorId(
        empresaId: string,
        asignacionId: string,
        cuentaEmpresaIdFiltro?: string,
    ): Promise<AsignacionTerritorialLectura | null>;
    listar(
        empresaId: string,
        filtros: FiltrosListarAsignacionesTerritoriales,
    ): Promise<ResultadoListadoAsignacionesTerritoriales>;
    resolverChacrasActivas(empresaId: string, cuentaEmpresaId: string): Promise<string[]>;
}
