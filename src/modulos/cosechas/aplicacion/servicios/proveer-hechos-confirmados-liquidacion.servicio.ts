import { Inject, Injectable } from '@nestjs/common';
import type {
    ProveedorHechosProductivosPublico,
    FiltrosHechosConfirmadosLiquidacion,
} from '../puertos/proveedor-hechos-productivos-publico.puerto';
import type { HechoConfirmadoLiquidacionLectura } from '../modelos-lectura/hecho-productivo.modelos-lectura';
import { REPOSITORIO_HECHO_PRODUCTIVO } from '../puertos/repositorio-hecho-productivo.puerto';
import type { RepositorioHechoProductivoPuerto } from '../puertos/repositorio-hecho-productivo.puerto';

@Injectable()
export class ProveerHechosConfirmadosLiquidacionServicio implements ProveedorHechosProductivosPublico {
    constructor(
        @Inject(REPOSITORIO_HECHO_PRODUCTIVO)
        private readonly repositorio: RepositorioHechoProductivoPuerto,
    ) {}

    async obtenerHechosConfirmadosParaLiquidacion(
        filtros: FiltrosHechosConfirmadosLiquidacion,
    ): Promise<HechoConfirmadoLiquidacionLectura[]> {
        return await this.repositorio.buscarConfirmadosParaLiquidacion(filtros);
    }
}
