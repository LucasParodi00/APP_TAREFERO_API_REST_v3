import { ConfiguracionRemuneracionLectura, TarifaRemuneracionLectura } from '../modelos-lectura';

export const CONSULTA_REMUNERACIONES = Symbol('CONSULTA_REMUNERACIONES');

export interface ConsultaRemuneracionesPuerto {
    obtenerConfiguracionEmpleado(empresaId: string, empleadoId: string): Promise<ConfiguracionRemuneracionLectura | null>;
    listarTarifas(empresaId: string): Promise<TarifaRemuneracionLectura[]>;
    obtenerTarifaPorId(empresaId: string, id: string): Promise<TarifaRemuneracionLectura | null>;
}
