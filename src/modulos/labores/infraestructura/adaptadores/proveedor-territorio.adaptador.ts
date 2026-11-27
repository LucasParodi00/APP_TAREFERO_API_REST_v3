import { Inject, Injectable, Optional } from '@nestjs/common';
import { ProveedorTerritorioPuerto, DatosLoteDto } from '../../aplicacion/puertos/proveedor-territorio.puerto';
import {
    TOKEN_RESOLVEDOR_LOTE_PUBLICO,
} from '../../../territorio/aplicacion/puertos/resolvedor-lote-publico.puerto';
import type {
    ResolvedorLotePublico,
} from '../../../territorio/aplicacion/puertos/resolvedor-lote-publico.puerto';
import {
    TOKEN_RESOLVEDOR_CHACRA_PUBLICO,
} from '../../../territorio/aplicacion/puertos/resolvedor-chacra-publico.puerto';
import type {
    ResolvedorChacraPublico,
} from '../../../territorio/aplicacion/puertos/resolvedor-chacra-publico.puerto';

@Injectable()
export class ProveedorTerritorioAdaptador implements ProveedorTerritorioPuerto {
    constructor(
        @Optional()
        @Inject(TOKEN_RESOLVEDOR_LOTE_PUBLICO)
        private readonly resolvedorLote?: ResolvedorLotePublico,
        @Optional()
        @Inject(TOKEN_RESOLVEDOR_CHACRA_PUBLICO)
        private readonly resolvedorChacra?: ResolvedorChacraPublico,
    ) {}

    async obtenerLote(empresaId: string, loteId: string): Promise<DatosLoteDto | null> {
        if (!this.resolvedorLote) {
            return {
                id: loteId,
                chacraId: '',
                nombre: 'Lote Simulado',
                activo: true,
            };
        }

        const lote = await this.resolvedorLote.resolverPorId(loteId);
        if (!lote || lote.empresaId !== empresaId) {
            return null;
        }

        return {
            id: lote.id,
            chacraId: lote.chacraId,
            nombre: lote.codigo,
            activo: lote.estado === 'ACTIVO',
        };
    }

    async validarLoteActivo(empresaId: string, loteId: string): Promise<boolean> {
        if (!this.resolvedorLote) {
            return true;
        }

        const lote = await this.resolvedorLote.resolverPorId(loteId);
        if (!lote || lote.empresaId !== empresaId) {
            return false;
        }

        return lote.estado === 'ACTIVO';
    }

    async validarChacraAsignada(empresaId: string, chacraId: string): Promise<boolean> {
        if (!this.resolvedorChacra) {
            return true;
        }

        const chacra = await this.resolvedorChacra.resolverPorId(chacraId);
        if (!chacra || chacra.empresaId !== empresaId) {
            return false;
        }

        return true;
    }
}
