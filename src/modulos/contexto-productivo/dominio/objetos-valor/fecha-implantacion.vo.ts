import { ErrorImplantacionInvalida } from '../errores';

export class FechaImplantacion {
    private readonly _valor: string;

    private constructor(valor: string) {
        this._valor = valor;
    }

    public static crear(raw: string): FechaImplantacion {
        if (!raw || typeof raw !== 'string') {
            throw new ErrorImplantacionInvalida('La fecha de implantación es obligatoria.');
        }

        const trimmed = raw.trim();
        const regexIso = /^\d{4}-\d{2}-\d{2}$/;
        if (!regexIso.test(trimmed)) {
            throw new ErrorImplantacionInvalida('La fecha de implantación debe tener formato YYYY-MM-DD.');
        }

        const fecha = new Date(`${trimmed}T00:00:00.000Z`);
        if (isNaN(fecha.getTime())) {
            throw new ErrorImplantacionInvalida('La fecha de implantación no representa una fecha válida en el calendario.');
        }

        return new FechaImplantacion(trimmed);
    }

    public get valor(): string {
        return this._valor;
    }

    public esAnteriorOIgualA(otraFecha: string | FechaImplantacion): boolean {
        const val = typeof otraFecha === 'string' ? otraFecha : otraFecha.valor;
        return this._valor <= val;
    }
}
