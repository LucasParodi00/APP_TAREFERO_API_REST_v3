import { AsistenciaLectura, VersionAsistenciaLectura } from '../modelos-lectura';

export const CONSULTA_ASISTENCIAS = Symbol('CONSULTA_ASISTENCIAS');

export interface FiltrosConsultaAsistencias {
    empresaId: string;
    empleadoId?: string;
    fechaDesde?: string;
    fechaHasta?: string;
    estado?: string;
    limite?: number;
    desplazamiento?: number;
}

export interface ConsultaAsistenciasPuerto {
    listar(filtros: FiltrosConsultaAsistencias): Promise<AsistenciaLectura[]>;
    obtenerPorId(empresaId: string, id: string): Promise<AsistenciaLectura | null>;
    obtenerPorEmpleadoYFecha(empresaId: string, empleadoId: string, fecha: string): Promise<AsistenciaLectura | null>;
    obtenerHistorial(empresaId: string, id: string): Promise<VersionAsistenciaLectura[]>;
}
