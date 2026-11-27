import { Injectable } from '@nestjs/common';
import {
    ProveedorInventarioPuerto,
    ItemConsumoInventarioDto,
    ResultadoProcesamientoConsumoDto,
} from '../../aplicacion/puertos/proveedor-inventario.puerto';

@Injectable()
export class ProveedorInventarioAdaptador implements ProveedorInventarioPuerto {
    confirmarConsumos(
        _empresaId: string,
        _ejecucionId: string,
        consumos: ItemConsumoInventarioDto[],
    ): Promise<ResultadoProcesamientoConsumoDto[]> {
        return Promise.resolve(
            consumos.map((c) => ({
                consumoId: c.consumoId,
                aprobado: true,
                motivoRechazo: null,
            })),
        );
    }
}
