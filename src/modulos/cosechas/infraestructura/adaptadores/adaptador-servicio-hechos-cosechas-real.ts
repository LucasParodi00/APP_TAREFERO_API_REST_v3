import { Inject, Injectable } from '@nestjs/common';
import type {
    HechoCosechaDto,
    ServicioHechosCosechasPuerto,
} from '../../../personal/aplicacion/puertos/servicio-hechos-cosechas.puerto';
import { PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO } from '../../aplicacion/puertos/proveedor-hechos-productivos-publico.puerto';
import type { ProveedorHechosProductivosPublico } from '../../aplicacion/puertos/proveedor-hechos-productivos-publico.puerto';

@Injectable()
export class AdaptadorServicioHechosCosechasReal implements ServicioHechosCosechasPuerto {
    constructor(
        @Inject(PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO)
        private readonly proveedorHechos: ProveedorHechosProductivosPublico,
    ) {}

    async obtenerHechosCosechasPorEmpleadoYPeriodo(
        empresaId: string,
        empleadoId: string,
        periodo: string,
    ): Promise<HechoCosechaDto[]> {
        const hechos = await this.proveedorHechos.obtenerHechosConfirmadosParaLiquidacion({
            empresaId,
            empleadoId,
            periodo,
        });

        return hechos.map((h) => ({
            idHecho: h.hechoProductivoId,
            versionHecho: h.numeroVersion,
            variedad: 'GENERAL',
            kilosNetos: h.cantidad,
            fecha: h.confirmadoEn.toISOString().slice(0, 10),
        }));
    }
}
