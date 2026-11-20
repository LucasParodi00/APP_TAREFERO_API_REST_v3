import { ErrorVariedadInvalida } from '../errores';

export class NombreVariedad {
    private constructor(private readonly _valor: string) {}

    public static crear(raw: string): NombreVariedad {
        if (!raw || typeof raw !== 'string') {
            throw new ErrorVariedadInvalida('El nombre de variedad es obligatorio.');
        }

        const colapsado = raw.trim().replace(/\s+/g, ' ');

        if (colapsado.length === 0 || colapsado.length > 150) {
            throw new ErrorVariedadInvalida('El nombre de variedad debe tener entre 1 y 150 caracteres.');
        }

        return new NombreVariedad(colapsado);
    }

    public get valor(): string {
        return this._valor;
    }

    public normalizar(): string {
        return this._valor
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    }

    public equals(otro: NombreVariedad): boolean {
        return otro ? this.normalizar() === otro.normalizar() : false;
    }
}
