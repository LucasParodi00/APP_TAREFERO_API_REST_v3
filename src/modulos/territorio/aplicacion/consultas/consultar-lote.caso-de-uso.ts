import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorLoteNoEncontrado, ErrorLoteFueraDeAlcance, ErrorAccesoDenegado } from '../../dominio';
import { resolverAlcanceTerritorio } from '../alcance';
import { TOKEN_CONSULTA_LOTES, type ConsultaLotes } from './consulta-lotes.puerto';
import type { LoteDetalleLectura } from '../modelos-lectura';

export interface ConsultaConsultarLote {
    contexto: ContextoSolicitud;
    loteId: string;
}

@Injectable()
export class ConsultarLoteCasoDeUso {
    constructor(
        @Inject(TOKEN_CONSULTA_LOTES)
        private readonly _consultaLotes: ConsultaLotes,
    ) {}

    public async ejecutar(consulta: ConsultaConsultarLote): Promise<LoteDetalleLectura> {
        const { contexto, loteId } = consulta;
        const alcance = resolverAlcanceTerritorio(contexto);
        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorAccesoDenegado('Contexto inválido: empresa no identificada.');
        }

        const lote = await this._consultaLotes.obtenerPorId(loteId, empresaId);
        if (!lote) {
            throw new ErrorLoteNoEncontrado(loteId);
        }

        if (alcance.tipo === 'SELECCION') {
            if (!alcance.chacraIds.includes(lote.chacraId)) {
                throw new ErrorLoteFueraDeAlcance();
            }
        }

        return lote;
    }
}
