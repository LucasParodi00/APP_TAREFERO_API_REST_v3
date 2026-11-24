import { ErrorImplantacionInvalida } from '../errores';

export class SectorLote {
    private readonly _valor: string;

    private constructor(valor: string) {
        this._valor = valor;
    }

    public static crear(raw?: string | null): SectorLote | null {
        if (!raw || typeof raw !== 'string') {
            return null;
        }

        const colapsado = raw.trim().replace(/\s+/g, ' ');
        if (colapsado.length === 0) {
            return null;
        }

        if (colapsado.length > 100) {
            throw new ErrorImplantacionInvalida('El sector del lote no puede superar los 100 caracteres.');
        }

        return new SectorLote(colapsado);
    }

    public get valor(): string {
        return this._valor;
    }

    public get normalizado(): string {
        return this._valor
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    }

    public esIgual(otro?: SectorLote | null): boolean {
        if (!otro) return false;
        return this.normalizado === otro.normalizado;
    }
}
