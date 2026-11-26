import { randomUUID } from 'crypto';
import { IntervaloHorario } from '../objetos-valor';

export class IntervaloAsistencia {
    private constructor(
        public readonly id: string,
        public readonly intervalo: IntervaloHorario,
    ) {}

    public static crear(intervalo: IntervaloHorario, id?: string): IntervaloAsistencia {
        return new IntervaloAsistencia(id ?? randomUUID(), intervalo);
    }

    public static reconstituir(id: string, intervalo: IntervaloHorario): IntervaloAsistencia {
        return new IntervaloAsistencia(id, intervalo);
    }

    public get ingreso(): string {
        return this.intervalo.ingreso;
    }

    public get egreso(): string {
        return this.intervalo.egreso;
    }

    public duracionMinutos(): number {
        return this.intervalo.duracionMinutos();
    }

    public duracionHoras(): number {
        return this.intervalo.duracionHoras();
    }

    public seSuperponeCon(otro: IntervaloAsistencia): boolean {
        return this.intervalo.seSuperponeCon(otro.intervalo);
    }
}
