import { ErrorPesajeInvalidoException } from '../errores/errores-cosechas';

export class PesadaBascula {
    readonly pesoBruto: number;
    readonly pesoTara: number;
    readonly pesoNeto: number;

    constructor(pesoBruto: number, pesoTara: number) {
        if (
            typeof pesoBruto !== 'number' ||
            typeof pesoTara !== 'number' ||
            isNaN(pesoBruto) ||
            isNaN(pesoTara) ||
            !isFinite(pesoBruto) ||
            !isFinite(pesoTara) ||
            pesoTara < 0 ||
            pesoBruto < pesoTara
        ) {
            throw new ErrorPesajeInvalidoException();
        }

        this.pesoBruto = Math.round(pesoBruto * 10000) / 10000;
        this.pesoTara = Math.round(pesoTara * 10000) / 10000;
        this.pesoNeto = Math.round((this.pesoBruto - this.pesoTara) * 10000) / 10000;
    }
}
