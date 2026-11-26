import { Inject, Injectable, Optional } from '@nestjs/common';
import type { ValidadorTerritorioCosechaPuerto } from '../../aplicacion/puertos/validador-territorio-cosecha.puerto';
import { TOKEN_RESOLVEDOR_LOTE_PUBLICO } from '../../../territorio/aplicacion/puertos/resolvedor-lote-publico.puerto';
import type { ResolvedorLotePublico } from '../../../territorio/aplicacion/puertos/resolvedor-lote-publico.puerto';
import { ErrorContextoAgronomicoInvalidoException } from '../../dominio/errores/errores-cosechas';

@Injectable()
export class AdaptadorValidadorTerritorioCosecha implements ValidadorTerritorioCosechaPuerto {
    constructor(
        @Optional()
        @Inject(TOKEN_RESOLVEDOR_LOTE_PUBLICO)
        private readonly resolvedorLote?: ResolvedorLotePublico,
    ) {}

    async validarLoteYChacra(loteId: string, chacraId: string, empresaId: string): Promise<void> {
        if (!this.resolvedorLote) {
            return;
        }

        try {
            const lote = await this.resolvedorLote.resolverPorId(loteId);
            if (!lote || lote.empresaId !== empresaId || lote.chacraId !== chacraId || lote.estado !== 'ACTIVO') {
                throw new ErrorContextoAgronomicoInvalidoException(
                    `El lote "${loteId}" no es válido o no pertenece a la empresa y chacra indicadas.`,
                );
            }
        } catch (error) {
            if (error instanceof ErrorContextoAgronomicoInvalidoException) {
                throw error;
            }
            throw new ErrorContextoAgronomicoInvalidoException(
                `Error al validar pertenencia territorial del lote: ${(error as Error).message}`,
            );
        }
    }
}
