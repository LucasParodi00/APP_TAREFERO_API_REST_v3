import { Inject, Injectable } from '@nestjs/common';
import type { ConsultaLotes } from '../../aplicacion/consultas';
import { TOKEN_CONSULTA_LOTES } from '../../aplicacion/consultas';
import type { LotePublico, ResolvedorLotePublico } from '../../aplicacion/puertos';

@Injectable()
export class AdaptadorResolvedorLotePublico implements ResolvedorLotePublico {
    constructor(
        @Inject(TOKEN_CONSULTA_LOTES)
        private readonly _consultaLotes: ConsultaLotes,
    ) {}

    public async resolverPorId(loteId: string): Promise<LotePublico | null> {
        return this._consultaLotes.resolverPublicoPorId(loteId);
    }
}
