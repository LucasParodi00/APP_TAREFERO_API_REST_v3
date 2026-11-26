import { HechoConfirmadoLiquidacionLectura } from '../modelos-lectura/hecho-productivo.modelos-lectura';

export const PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO = Symbol('PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO');

export interface FiltrosHechosConfirmadosLiquidacion {
    empresaId: string;
    empleadoId?: string;
    periodo?: string; // Formato AAAA-MM
    origenCosechaProduccionId?: string;
}

export interface ProveedorHechosProductivosPublico {
    obtenerHechosConfirmadosParaLiquidacion(
        filtros: FiltrosHechosConfirmadosLiquidacion,
    ): Promise<HechoConfirmadoLiquidacionLectura[]>;
}
