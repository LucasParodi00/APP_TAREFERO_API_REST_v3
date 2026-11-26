export const VALIDADOR_DESTINO_TERCERO = Symbol('VALIDADOR_DESTINO_TERCERO');

export interface ValidadorDestinoTerceroPuerto {
    validarDestino(destinoTerceroId: string, empresaId: string): Promise<void>;
}
