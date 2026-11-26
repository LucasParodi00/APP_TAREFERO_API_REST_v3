import { ErrorIntervaloInvalido } from '../errores/errores-labores';

export class IntervaloTiempo {
    readonly inicio: Date;
    readonly fin: Date | null;

    constructor(inicio: Date, fin?: Date | null) {
        if (!inicio || isNaN(inicio.getTime())) {
            throw new ErrorIntervaloInvalido('La fecha de inicio del intervalo es obligatoria y debe ser válida.');
        }

        if (fin !== undefined && fin !== null) {
            if (isNaN(fin.getTime())) {
                throw new ErrorIntervaloInvalido('La fecha de fin del intervalo debe ser válida.');
            }
            if (fin.getTime() < inicio.getTime()) {
                throw new ErrorIntervaloInvalido('La fecha de fin no puede ser anterior a la de inicio.');
            }
            this.fin = fin;
        } else {
            this.fin = null;
        }

        this.inicio = inicio;
        Object.freeze(this);
    }

    duracionHoras(): number | null {
        if (!this.fin) {
            return null;
        }
        const diffMs = this.fin.getTime() - this.inicio.getTime();
        return Number((diffMs / 3600000).toFixed(4));
    }

    seSuperponeCon(otro: IntervaloTiempo): boolean {
        const finA = this.fin ? this.fin.getTime() : Infinity;
        const finB = otro.fin ? otro.fin.getTime() : Infinity;

        return this.inicio.getTime() < finB && otro.inicio.getTime() < finA;
    }
}
