import { Inject, Injectable, Optional } from '@nestjs/common';
import type { ValidadorContextoProductivoCosechaPuerto } from '../../aplicacion/puertos/validador-contexto-productivo-cosecha.puerto';
import { TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO } from '../../../contexto-productivo/aplicacion/puertos/resolvedor-contexto-productivo-publico.puerto';
import type { ResolvedorContextoProductivoPublico } from '../../../contexto-productivo/aplicacion/puertos/resolvedor-contexto-productivo-publico.puerto';
import { ErrorContextoAgronomicoInvalidoException } from '../../dominio/errores/errores-cosechas';

@Injectable()
export class AdaptadorValidadorContextoProductivoCosecha implements ValidadorContextoProductivoCosechaPuerto {
    constructor(
        @Optional()
        @Inject(TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO)
        private readonly resolvedorContexto?: ResolvedorContextoProductivoPublico,
    ) {}

    async validarContextoProductivo(
        implantacionId: string,
        cicloProductivoId: string,
        loteId: string,
        empresaId: string,
    ): Promise<void> {
        if (!this.resolvedorContexto) {
            return;
        }

        try {
            const contexto = await this.resolvedorContexto.resolverContexto({
                empresaId,
                loteId,
                implantacionId,
                cicloId: cicloProductivoId,
            });

            if (!contexto || contexto.implantacionId !== implantacionId || contexto.cicloId !== cicloProductivoId) {
                throw new ErrorContextoAgronomicoInvalidoException(
                    'La implantación o ciclo productivo no corresponden al lote o empresa indicados.',
                );
            }
        } catch (error) {
            if (error instanceof ErrorContextoAgronomicoInvalidoException) {
                throw error;
            }
            throw new ErrorContextoAgronomicoInvalidoException(
                `Error al validar contexto productivo agronómico: ${(error as Error).message}`,
            );
        }
    }
}
