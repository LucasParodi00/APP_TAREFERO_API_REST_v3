import { ErrorCampanaInvalida } from '../errores';

export class NombreCampana {
    private readonly _valor: string;

    private constructor(valor: string) {
        this._valor = valor;
    }

    public static crear(raw: string): NombreCampana {
        if (!raw || typeof raw !== 'string') {
            throw new ErrorCampanaInvalida('El nombre de la campaña es obligatorio.');
        }

        const colapsado = raw.trim().replace(/\s+/g, ' ');
        if (colapsado.length === 0) {
            throw new ErrorCampanaInvalida('El nombre de la campaña no puede estar vacío.');
        }

        if (colapsado.length > 150) {
            throw new ErrorCampanaInvalida('El nombre de la campaña no puede superar los 150 caracteres.');
        }

        return new NombreCampana(colapsado);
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
}
