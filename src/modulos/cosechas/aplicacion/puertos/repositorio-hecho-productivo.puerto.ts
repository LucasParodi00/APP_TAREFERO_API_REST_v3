import { HechoProductivo } from '../../dominio/agregados/hecho-productivo';
import type { FiltrosHechosConfirmadosLiquidacion } from './proveedor-hechos-productivos-publico.puerto';
import type { HechoConfirmadoLiquidacionLectura } from '../modelos-lectura/hecho-productivo.modelos-lectura';

export const REPOSITORIO_HECHO_PRODUCTIVO = Symbol('REPOSITORIO_HECHO_PRODUCTIVO');

export interface RepositorioHechoProductivoPuerto {
    guardar(hecho: HechoProductivo): Promise<void>;
    buscarPorId(id: string): Promise<HechoProductivo | null>;
    buscarPorIdYEmpresa(id: string, empresaId: string): Promise<HechoProductivo | null>;
    buscarConfirmadosParaLiquidacion(filtros: FiltrosHechosConfirmadosLiquidacion): Promise<HechoConfirmadoLiquidacionLectura[]>;
}
