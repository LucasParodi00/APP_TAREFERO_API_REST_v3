import { ConciliacionMerma } from '../objetos-valor/conciliacion-merma.vo';

export interface ParametrosCrearRecepcionConciliacion {
    id: string;
    entregaId: string;
    fechaRecepcion: Date;
    conciliacion: ConciliacionMerma;
    ticketDestinoArchivoId?: string;
}

export class RecepcionConciliacion {
    readonly id: string;
    readonly entregaId: string;
    readonly fechaRecepcion: Date;
    readonly conciliacion: ConciliacionMerma;
    readonly ticketDestinoArchivoId?: string;

    private constructor(params: ParametrosCrearRecepcionConciliacion) {
        this.id = params.id;
        this.entregaId = params.entregaId;
        this.fechaRecepcion = params.fechaRecepcion;
        this.conciliacion = params.conciliacion;
        this.ticketDestinoArchivoId = params.ticketDestinoArchivoId;
    }

    static crear(params: ParametrosCrearRecepcionConciliacion): RecepcionConciliacion {
        return new RecepcionConciliacion(params);
    }

    static reconstituir(params: ParametrosCrearRecepcionConciliacion): RecepcionConciliacion {
        return new RecepcionConciliacion(params);
    }
}
