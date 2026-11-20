export interface IntegranteCuadrillaLectura {
    id: string;
    empleadoId: string;
    nombre: string;
    apellido: string;
    documento: string;
    telefono?: string;
    inicio: string;
    fin?: string;
    esLider: boolean;
    activo: boolean;
}

export interface ResponsabilidadCuadrillaLectura {
    id: string;
    capatazEmpleadoId: string;
    capatazNombre?: string;
    capatazApellido?: string;
    inicio: string;
    fin?: string;
    asignadaPorCuentaId: string;
    esVigente: boolean;
}

export interface CuadrillaResumenLectura {
    id: string;
    empresaId: string;
    codigo: string;
    nombre: string;
    estado: string;
    creadorEmpleadoId: string;
    capatazResponsableId: string;
    liderActualId?: string;
    cantidadIntegrantesActivos: number;
    version: number;
    creadoEn: string;
    actualizadoEn: string;
}

export interface CuadrillaDetalleLectura extends CuadrillaResumenLectura {
    integrantes: IntegranteCuadrillaLectura[];
    responsabilidades: ResponsabilidadCuadrillaLectura[];
}

export interface ComposicionCuadrillaLectura {
    cuadrillaId: string;
    codigo: string;
    nombre: string;
    capatazResponsableId: string;
    liderActualId?: string;
    integrantes: IntegranteCuadrillaLectura[];
}
