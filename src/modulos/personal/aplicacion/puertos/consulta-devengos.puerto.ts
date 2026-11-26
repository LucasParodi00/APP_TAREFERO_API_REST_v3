import { DevengoBrutoLectura } from '../modelos-lectura';

export const CONSULTA_DEVENGOS = Symbol('CONSULTA_DEVENGOS');

export interface ConsultaDevengosPuerto {
    listarPorEmpleado(empresaId: string, empleadoId: string): Promise<DevengoBrutoLectura[]>;
    obtenerPorId(empresaId: string, id: string): Promise<DevengoBrutoLectura | null>;
    obtenerPorEmpleadoYPeriodo(empresaId: string, empleadoId: string, periodo: string): Promise<DevengoBrutoLectura | null>;
}
