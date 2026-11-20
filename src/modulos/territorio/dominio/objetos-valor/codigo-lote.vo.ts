import { ErrorCodigoLoteInvalido } from '../errores';

export function normalizarCodigoLote(valor: string): string {
    if (!valor || typeof valor !== 'string') return '';
    let s = valor.normalize('NFC').trim().toLowerCase();
    s = s.replace(/\s+/g, ' ');
    s = s
        .replace(/[àáâãäåāăą]/gu, 'a')
        .replace(/[èéêëēĕėęě]/gu, 'e')
        .replace(/[ìíîïĩīĭįİ]/gu, 'i')
        .replace(/[òóôõöøōŏő]/gu, 'o')
        .replace(/[ùúûüũūŭůűų]/gu, 'u');
    return s;
}

export class CodigoLote {
    private readonly _valor: string;
    private readonly _claveNormalizada: string;

    private constructor(valor: string, claveNormalizada: string) {
        this._valor = valor;
        this._claveNormalizada = claveNormalizada;
    }

    public static crear(valor: string): CodigoLote {
        if (!valor || typeof valor !== 'string') {
            throw new ErrorCodigoLoteInvalido();
        }

        const recortado = valor.trim();
        if (recortado.length === 0 || recortado.length > 30) {
            throw new ErrorCodigoLoteInvalido();
        }

        const normalizado = normalizarCodigoLote(recortado);
        return new CodigoLote(recortado, normalizado);
    }

    get valor(): string {
        return this._valor;
    }

    get claveNormalizada(): string {
        return this._claveNormalizada;
    }
}
