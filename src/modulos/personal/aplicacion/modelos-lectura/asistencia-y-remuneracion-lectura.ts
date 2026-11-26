export interface IntervaloAsistenciaLectura {
    id: string;
    ingreso: string;
    egreso: string;
    duracionMinutos: number;
    duracionHoras: number;
}

export interface VersionAsistenciaLectura {
    id: string;
    numeroVersion: number;
    resultado: string;
    intervalos: IntervaloAsistenciaLectura[];
    motivoCorreccion: string | null;
    modificadoPorCuentaId: string;
    fechaHoraUtc: string;
}

export interface AsistenciaLectura {
    id: string;
    empresaId: string;
    empleadoId: string;
    fecha: string;
    estado: string;
    resultado: string;
    horasTotales: number;
    minutosTotales: number;
    intervalos: IntervaloAsistenciaLectura[];
    versiones: VersionAsistenciaLectura[];
}

export interface ConfiguracionRemuneracionLectura {
    id: string;
    empresaId: string;
    empleadoId: string;
    modalidad: string;
    montoBase: { monto: string; moneda: string } | null;
}

export interface TarifaRemuneracionLectura {
    id: string;
    empresaId: string;
    concepto: string;
    tipoComponente: string;
    valorUnitario: { monto: string; moneda: string };
    unidadMedida: string;
    vigenteDesde: string;
    vigenteHasta?: string;
    activo: boolean;
}

export interface ComponenteDevengoLectura {
    id: string;
    tipo: string;
    descripcion: string;
    cantidad: number;
    valorUnitario: { monto: string; moneda: string };
    subtotal: { monto: string; moneda: string };
    origen: {
        modulo: string;
        tipoHecho: string;
        idHecho: string;
        versionHecho: number;
    };
}

export interface DevengoBrutoLectura {
    id: string;
    empresaId: string;
    empleadoId: string;
    periodo: string;
    fechaCalculo: string;
    estado: string;
    totalBruto: { monto: string; moneda: string };
    componentes: ComponenteDevengoLectura[];
}

export interface ContextoPersonalLectura {
    empleadoId: string;
    empresaId: string;
    nombreCompleto: string;
    documento: string;
    estado: string;
    modalidadRemuneracion?: string;
    cuadrillaActual?: {
        id: string;
        codigo: string;
        nombre: string;
        esLider: boolean;
    };
    restriccionesActivas: Array<{
        tipo: string;
        mensaje: string;
    }>;
    indisponibilidadActiva?: {
        tipo: string;
        mensaje: string;
        hasta: string;
    };
}
