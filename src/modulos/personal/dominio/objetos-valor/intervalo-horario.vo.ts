import { ErrorIntervaloAsistenciaInvalido } from '../errores';

export class IntervaloHorario {
    private static readonly REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

    private constructor(
        public readonly ingreso: string,
        public readonly egreso: string,
    ) {}

    public static crear(ingreso: string, egreso: string): IntervaloHorario {
        if (!this.REGEX_HORA.test(ingreso)) {
            throw new ErrorIntervaloAsistenciaInvalido(
                `Formato de hora de ingreso inválido: "${ingreso}". Formato esperado: HH:mm.`,
            );
        }
        if (!this.REGEX_HORA.test(egreso)) {
            throw new ErrorIntervaloAsistenciaInvalido(
                `Formato de hora de egreso inválido: "${egreso}". Formato esperado: HH:mm.`,
            );
        }

        const minIngreso = this.aMinutosDesdeMedianoche(ingreso);
        const minEgreso = this.aMinutosDesdeMedianoche(egreso);

        if (minEgreso <= minIngreso) {
            throw new ErrorIntervaloAsistenciaInvalido(
                `El egreso (${egreso}) debe ser estrictamente posterior al ingreso (${ingreso}).`,
            );
        }

        return new IntervaloHorario(ingreso, egreso);
    }

    public duracionMinutos(): number {
        return IntervaloHorario.aMinutosDesdeMedianoche(this.egreso) - IntervaloHorario.aMinutosDesdeMedianoche(this.ingreso);
    }

    public duracionHoras(): number {
        return this.duracionMinutos() / 60;
    }

    public seSuperponeCon(otro: IntervaloHorario): boolean {
        const iniA = IntervaloHorario.aMinutosDesdeMedianoche(this.ingreso);
        const finA = IntervaloHorario.aMinutosDesdeMedianoche(this.egreso);
        const iniB = IntervaloHorario.aMinutosDesdeMedianoche(otro.ingreso);
        const finB = IntervaloHorario.aMinutosDesdeMedianoche(otro.egreso);

        return Math.max(iniA, iniB) < Math.min(finA, finB);
    }

    private static aMinutosDesdeMedianoche(hora: string): number {
        const [hh, mm] = hora.split(':').map(Number);
        return hh * 60 + mm;
    }
}
