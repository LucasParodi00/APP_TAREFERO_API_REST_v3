import { Inject, Injectable, Optional } from '@nestjs/common';
import type { ServicioTerritorioObservacionesPuerto } from '../../aplicacion/puertos';
import type { ResolvedorChacraPublico, ResolvedorLotePublico } from '../../../territorio/aplicacion/puertos';
import { TOKEN_RESOLVEDOR_CHACRA_PUBLICO, TOKEN_RESOLVEDOR_LOTE_PUBLICO } from '../../../territorio/aplicacion/puertos';

@Injectable()
export class AdaptadorServicioTerritorioObservaciones implements ServicioTerritorioObservacionesPuerto {
    constructor(
        @Optional()
        @Inject(TOKEN_RESOLVEDOR_CHACRA_PUBLICO)
        private readonly resolvedorChacra?: ResolvedorChacraPublico,
        @Optional()
        @Inject(TOKEN_RESOLVEDOR_LOTE_PUBLICO)
        private readonly resolvedorLote?: ResolvedorLotePublico,
    ) {}

    async validarChacraPerteneceAEmpresa(empresaId: string, chacraId: string): Promise<boolean> {
        if (!this.resolvedorChacra) {
            return true;
        }
        const chacra = await this.resolvedorChacra.resolverPorId(chacraId);
        if (!chacra) {
            return false;
        }
        return chacra.empresaId === empresaId;
    }

    async validarLotePerteneceAChacra(empresaId: string, chacraId: string, loteId: string): Promise<boolean> {
        if (!this.resolvedorLote) {
            return true;
        }
        const lote = await this.resolvedorLote.resolverPorId(loteId);
        if (!lote) {
            return false;
        }
        return lote.empresaId === empresaId && lote.chacraId === chacraId;
    }

    async validarLotePerteneceAEmpresa(empresaId: string, loteId: string): Promise<boolean> {
        if (!this.resolvedorLote) {
            return true;
        }
        const lote = await this.resolvedorLote.resolverPorId(loteId);
        if (!lote) {
            return false;
        }
        return lote.empresaId === empresaId;
    }
}
