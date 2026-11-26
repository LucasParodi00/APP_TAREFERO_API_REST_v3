export const SERVICIO_HECHOS_COSECHAS = Symbol('SERVICIO_HECHOS_COSECHAS');

export interface HechoCosechaDto {
    idHecho: string;
    versionHecho: number;
    variedad: string;
    kilosNetos: number;
    fecha: string;
}

export interface ServicioHechosCosechasPuerto {
    obtenerHechosCosechasPorEmpleadoYPeriodo(empresaId: string, empleadoId: string, periodo: string): Promise<HechoCosechaDto[]>;
}
