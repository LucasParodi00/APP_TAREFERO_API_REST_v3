import { ErrorCampanaInvalida } from '../errores';

export class PeriodoCampana {
    private readonly _fechaInicio: string;
    private readonly _fechaFinTentativa: string;

    private constructor(fechaInicio: string, fechaFinTentativa: string) {
        this._fechaInicio = fechaInicio;
        this._fechaFinTentativa = fechaFinTentativa;
    }

    public static crear(fechaInicioRaw: string, fechaFinTentativaRaw: string): PeriodoCampana {
        if (!fechaInicioRaw || !fechaFinTentativaRaw) {
            throw new ErrorCampanaInvalida('Las fechas de inicio y finalización tentativa son obligatorias.');
        }

        const fInicio = fechaInicioRaw.trim();
        const fFin = fechaFinTentativaRaw.trim();
        const regexIso = /^\d{4}-\d{2}-\d{2}$/;

        if (!regexIso.test(fInicio) || !regexIso.test(fFin)) {
            throw new ErrorCampanaInvalida('Las fechas del período de campaña deben tener formato YYYY-MM-DD.');
        }

        if (fFin < fInicio) {
            throw new ErrorCampanaInvalida('La fecha de finalización tentativa no puede ser anterior a la fecha de inicio.');
        }

        return new PeriodoCampana(fInicio, fFin);
    }

    public get fechaInicio(): string {
        return this._fechaInicio;
    }

    public get fechaFinTentativa(): string {
        return this._fechaFinTentativa;
    }

    public validarFechaCierre(fechaCierreRaw: string): void {
        if (!fechaCierreRaw) {
            throw new ErrorCampanaInvalida('La fecha de cierre de campaña es obligatoria.');
        }

        const fCierre = fechaCierreRaw.trim();
        const regexIso = /^\d{4}-\d{2}-\d{2}$/;
        if (!regexIso.test(fCierre)) {
            throw new ErrorCampanaInvalida('La fecha de cierre debe tener formato YYYY-MM-DD.');
        }

        if (fCierre < this._fechaInicio) {
            throw new ErrorCampanaInvalida(
                'La fecha de cierre no puede ser anterior a la fecha de inicio de la campaña (CUL-BR-017).',
            );
        }
    }
}
