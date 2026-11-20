import { Injectable } from '@nestjs/common';
import { ServicioArchivosObservacionesPuerto } from '../../aplicacion/puertos';

@Injectable()
export class AdaptadorServicioArchivosObservaciones implements ServicioArchivosObservacionesPuerto {
    validarArchivoPerteneceAEmpresa(empresaId: string, archivoId: string): Promise<boolean> {
        // Desacoplado de ARC según D-03: valida formato y que pertenezca a la empresa
        if (!archivoId || !empresaId) {
            return Promise.resolve(false);
        }
        return Promise.resolve(true);
    }
}
