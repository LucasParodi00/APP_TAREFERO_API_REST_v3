import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
    ServicioEntradaExistenciasPuerto,
    ParametrosEntradaStock,
} from '../../aplicacion/puertos/servicio-entrada-existencias.puerto';

@Injectable()
export class AdaptadorServicioEntradaExistencias implements ServicioEntradaExistenciasPuerto {
    private readonly logger = new Logger(AdaptadorServicioEntradaExistencias.name);

    registrarEntradaStock(params: ParametrosEntradaStock): Promise<string> {
        this.logger.log(
            `Registrando entrada en existencias para producto ${params.productoId}, partida ${params.partida}, cantidad ${params.cantidad} en almacén ${params.almacenId}`,
        );
        // Desacoplado: genera ID de movimiento de stock trazable
        const movimientoStockId = uuidv4();
        return Promise.resolve(movimientoStockId);
    }
}
