import { MomentoPesaje } from '../enumeraciones/momento-pesaje.enum';
import { PesadaBascula } from '../objetos-valor/pesada-bascula.vo';
import { ErrorPesajeInvalidoException } from '../errores/errores-cosechas';

export interface ParametrosCrearPesajeCosecha {
    id: string;
    cosechaId: string;
    empresaId: string;
    fecha: Date;
    pesada: PesadaBascula;
    balanza: string;
    momento: MomentoPesaje;
    ticketArchivoId?: string;
    observaciones?: string;
}

export class PesajeCosecha {
    readonly id: string;
    readonly cosechaId: string;
    readonly empresaId: string;
    readonly fecha: Date;
    readonly pesada: PesadaBascula;
    readonly balanza: string;
    readonly momento: MomentoPesaje;
    readonly ticketArchivoId?: string;
    readonly observaciones?: string;

    private constructor(params: ParametrosCrearPesajeCosecha) {
        if (!params.balanza || params.balanza.trim().length === 0) {
            throw new ErrorPesajeInvalidoException('El pesaje debe identificar la balanza utilizada.');
        }

        this.id = params.id;
        this.cosechaId = params.cosechaId;
        this.empresaId = params.empresaId;
        this.fecha = params.fecha;
        this.pesada = params.pesada;
        this.balanza = params.balanza.trim();
        this.momento = params.momento;
        this.ticketArchivoId = params.ticketArchivoId;
        this.observaciones = params.observaciones?.trim();
    }

    static crear(params: ParametrosCrearPesajeCosecha): PesajeCosecha {
        return new PesajeCosecha(params);
    }

    static reconstituir(params: ParametrosCrearPesajeCosecha): PesajeCosecha {
        return new PesajeCosecha(params);
    }
}
