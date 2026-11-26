import { Injectable, Logger } from '@nestjs/common';
import { ValidadorDestinoTerceroPuerto } from '../../aplicacion/puertos/validador-destino-tercero.puerto';
import { ErrorDespachoInvalidoException } from '../../dominio/errores/errores-cosechas';

@Injectable()
export class AdaptadorValidadorDestinoTercero implements ValidadorDestinoTerceroPuerto {
    private readonly logger = new Logger(AdaptadorValidadorDestinoTercero.name);

    validarDestino(destinoTerceroId: string, empresaId: string): Promise<void> {
        if (!destinoTerceroId || destinoTerceroId.trim() === '') {
            return Promise.reject(new ErrorDespachoInvalidoException('El destino de tercero no puede estar vacío.'));
        }
        this.logger.log(`Destino de tercero ${destinoTerceroId} validado para empresa ${empresaId}`);
        return Promise.resolve();
    }
}
