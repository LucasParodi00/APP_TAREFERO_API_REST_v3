import { ServicioLotesTerritorio, InformacionLoteTerritorio } from '../../aplicacion/puertos/servicio-lotes-territorio.puerto';
import { ResolvedorLotePublico } from '../../../territorio/aplicacion/puertos/resolvedor-lote-publico.puerto';

export class AdaptadorServicioLotesTerritorio implements ServicioLotesTerritorio {
    constructor(private readonly resolvedorLote: ResolvedorLotePublico) {}

    public async obtenerLote(loteId: string, empresaId: string): Promise<InformacionLoteTerritorio | null> {
        const lote = await this.resolvedorLote.resolverPorId(loteId);
        if (!lote || lote.empresaId !== empresaId) {
            return null;
        }

        return {
            id: lote.id,
            empresaId: lote.empresaId,
            chacraId: lote.chacraId,
            codigo: lote.codigo,
            activo: lote.estado === 'ACTIVO',
            superficieOficialHectareas: lote.superficieOficialHectareas,
        };
    }
}
