import { randomUUID } from 'crypto';
import { FechaHoraUtc } from '../../../../comun/dominio';
import { ResultadoAsistencia } from '../enumeraciones';
import { MotivoCorreccionAsistencia } from '../objetos-valor';
import { IntervaloAsistencia } from './intervalo-asistencia';

export interface PropsVersionAsistencia {
    id?: string;
    numeroVersion: number;
    resultado: ResultadoAsistencia;
    intervalos: IntervaloAsistencia[];
    motivoCorreccion: MotivoCorreccionAsistencia | null;
    modificadoPorCuentaId: string;
    fechaHoraUtc: FechaHoraUtc;
}

export class VersionAsistencia {
    public readonly id: string;
    public readonly numeroVersion: number;
    public readonly resultado: ResultadoAsistencia;
    public readonly intervalos: readonly IntervaloAsistencia[];
    public readonly motivoCorreccion: MotivoCorreccionAsistencia | null;
    public readonly modificadoPorCuentaId: string;
    public readonly fechaHoraUtc: FechaHoraUtc;

    private constructor(props: PropsVersionAsistencia) {
        this.id = props.id ?? randomUUID();
        this.numeroVersion = props.numeroVersion;
        this.resultado = props.resultado;
        this.intervalos = Object.freeze([...props.intervalos]);
        this.motivoCorreccion = props.motivoCorreccion;
        this.modificadoPorCuentaId = props.modificadoPorCuentaId;
        this.fechaHoraUtc = props.fechaHoraUtc;
        Object.freeze(this);
    }

    public static crear(props: PropsVersionAsistencia): VersionAsistencia {
        return new VersionAsistencia(props);
    }
}
