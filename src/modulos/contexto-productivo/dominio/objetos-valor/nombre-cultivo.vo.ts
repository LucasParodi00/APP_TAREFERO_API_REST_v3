import { ErrorCultivoDuplicado } from '../errores';

export class NombreCultivo {
    private constructor(private readonly _valor: string) {}

    public static crear(raw: string): NombreCultivo {
        if (!raw || typeof raw !== 'string') {
            throw new ErrorCultivoDuplicado('El nombre de cultivo es obligatorio.');
        }

        const colapsado = raw.trim().replace(/\s+/g, ' ');

        if (colapsado.length === 0 || colapsado.length > 150) {
            throw new ErrorCultivoDuplicado('El nombre de cultivo debe tener entre 1 y 150 caracteres.');
        }

        return new NombreCultivo(colapsado);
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

    public equals(otro: NombreCultivo): boolean {
        return otro ? this.normalizar() === otro.normalizar() : false;
    }
}
