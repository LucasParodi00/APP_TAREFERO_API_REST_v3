import type { PoligonoGeoJson } from '../../dominio/objetos-valor';

export const TOKEN_SERVICIO_ESPACIAL = Symbol('ServicioEspacial');

export interface ResultadoValidacionEspacial {
    superficieHectareas: number;
}

export interface ServicioEspacial {
    validarNoSuperposicionYCalcularSuperficie(
        empresaId: string,
        geometria: PoligonoGeoJson,
        excluirLoteId?: string,
    ): Promise<ResultadoValidacionEspacial>;
}
