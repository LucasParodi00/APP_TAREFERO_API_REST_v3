import { Injectable } from '@nestjs/common';
import { ProveedorObservacionesPuerto, DatosObservacionDto } from '../../aplicacion/puertos/proveedor-observaciones.puerto';

@Injectable()
export class ProveedorObservacionesAdaptador implements ProveedorObservacionesPuerto {
    obtenerObservacion(empresaId: string, observacionId: string): Promise<DatosObservacionDto | null> {
        return Promise.resolve({
            id: observacionId,
            empresaId,
            urgencia: 'ALTA',
        });
    }
}
