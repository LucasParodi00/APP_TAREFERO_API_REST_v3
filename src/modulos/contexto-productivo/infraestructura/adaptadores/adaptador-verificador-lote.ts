import { VerificadorLote } from '../../aplicacion/puertos/verificador-lote.puerto';
import { ResolvedorLotePublico } from '../../../territorio/aplicacion/puertos/resolvedor-lote-publico.puerto';

export class AdaptadorVerificadorLote implements VerificadorLote {
    constructor(private readonly resolvedorLote: ResolvedorLotePublico) {}

    public async verificarLoteActivoDeEmpresa(loteId: string, empresaId: string): Promise<boolean> {
        const lote = await this.resolvedorLote.resolverPorId(loteId);
        if (!lote) {
            return false;
        }
        return lote.estado === 'ACTIVO' && lote.empresaId === empresaId;
    }
}
