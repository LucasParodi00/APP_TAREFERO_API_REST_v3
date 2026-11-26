import { FechaCivil } from '../../../../comun/dominio';
import { ErrorVigenciaTarifaInvalida } from '../errores';

export class VigenciaTarifa {
    private constructor(
        public readonly desde: FechaCivil,
        public readonly hasta?: FechaCivil,
    ) {}

    public static crear(desde: FechaCivil, hasta?: FechaCivil): VigenciaTarifa {
        if (!desde) {
            throw new ErrorVigenciaTarifaInvalida('La fecha desde de vigencia es obligatoria.');
        }

        if (hasta && hasta.valor < desde.valor) {
            throw new ErrorVigenciaTarifaInvalida(
                `La fecha hasta (${hasta.valor}) no puede ser anterior a la fecha desde (${desde.valor}).`,
            );
        }

        return new VigenciaTarifa(desde, hasta);
    }

    public estaVigenteEn(fecha: FechaCivil): boolean {
        if (fecha.valor < this.desde.valor) {
            return false;
        }
        if (this.hasta && fecha.valor > this.hasta.valor) {
            return false;
        }
        return true;
    }
}
