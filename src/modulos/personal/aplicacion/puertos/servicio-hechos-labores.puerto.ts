export const SERVICIO_HECHOS_LABORES = Symbol('SERVICIO_HECHOS_LABORES');

export interface HechoLaborDto {
    idHecho: string;
    versionHecho: number;
    laborId: string;
    descripcionLabor: string;
    cantidad: number;
    unidadMedida: string;
    fecha: string;
}

export interface ServicioHechosLaboresPuerto {
    obtenerHechosLaboresPorEmpleadoYPeriodo(empresaId: string, empleadoId: string, periodo: string): Promise<HechoLaborDto[]>;
}
