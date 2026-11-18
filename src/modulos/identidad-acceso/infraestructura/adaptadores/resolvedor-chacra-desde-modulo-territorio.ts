import { ResolvedorChacra, ChacraAcceso } from '../../aplicacion/puertos/resolvedor-chacra.puerto';
import { ResolvedorChacraPublico } from '../../../territorio/aplicacion/puertos/resolvedor-chacra-publico.puerto';
import { ValidacionTerritorialNoDisponible } from '../../dominio/errores/errores-identidad-acceso';

export class ResolvedorChacraDesdeModuloTerritorio implements ResolvedorChacra {
    constructor(private readonly resolvedorChacraPublico: ResolvedorChacraPublico) {}

    async resolverPorId(chacraId: string): Promise<ChacraAcceso | null> {
        try {
            const chacra = await this.resolvedorChacraPublico.resolverPorId(chacraId);
            if (!chacra) {
                return null;
            }

            return {
                id: chacra.id,
                empresaId: chacra.empresaId,
                estado: chacra.estado,
            };
        } catch (error) {
            if (error instanceof ValidacionTerritorialNoDisponible) {
                throw error;
            }
            throw new ValidacionTerritorialNoDisponible(
                'Falla al consultar el resolvedor público de Territorio: ' +
                    (error instanceof Error ? error.message : String(error)),
            );
        }
    }
}
