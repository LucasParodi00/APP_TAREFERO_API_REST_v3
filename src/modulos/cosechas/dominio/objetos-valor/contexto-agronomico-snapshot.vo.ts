import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorContextoAgronomicoInvalidoException } from '../errores/errores-cosechas';

export class ContextoAgronomicoSnapshot {
    readonly chacraId: string;
    readonly loteId: string;
    readonly implantacionId: string;
    readonly cicloProductivoId: string;
    readonly laborId?: string;

    constructor(chacraId: string, loteId: string, implantacionId: string, cicloProductivoId: string, laborId?: string) {
        try {
            this.chacraId = new IdentificadorUuid(chacraId).valor;
            this.loteId = new IdentificadorUuid(loteId).valor;
            this.implantacionId = new IdentificadorUuid(implantacionId).valor;
            this.cicloProductivoId = new IdentificadorUuid(cicloProductivoId).valor;
            if (laborId !== undefined && laborId !== null && laborId.trim().length > 0) {
                this.laborId = new IdentificadorUuid(laborId).valor;
            }
        } catch {
            throw new ErrorContextoAgronomicoInvalidoException(
                'El contexto agronómico posee identificadores inválidos o ausentes.',
            );
        }
    }
}
