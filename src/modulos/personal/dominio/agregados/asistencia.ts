import { FechaCivil, FechaHoraUtc, IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoAsistencia, ModalidadRemuneracion, ResultadoAsistencia } from '../enumeraciones';
import { IntervaloAsistencia, VersionAsistencia } from '../entidades';
import { MotivoCorreccionAsistencia } from '../objetos-valor';
import {
    ErrorAsistenciaInvalida,
    ErrorAsistenciaYaConfirmada,
    ErrorIntervalosObligatoriosPorHora,
    ErrorIntervalosSuperpuestos,
    ErrorMotivoCorreccionRequerido,
} from '../errores';

export interface PropsCrearBorradorAsistencia {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    empleadoId: IdentificadorUuid;
    fecha: FechaCivil;
    resultado: ResultadoAsistencia;
}

export interface PropsReconstituirAsistencia {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    empleadoId: IdentificadorUuid;
    fecha: FechaCivil;
    estado: EstadoAsistencia;
    resultado: ResultadoAsistencia;
    intervalos: IntervaloAsistencia[];
    versiones: VersionAsistencia[];
}

export interface PropsCorregirAsistencia {
    nuevoResultado: ResultadoAsistencia;
    nuevosIntervalos: IntervaloAsistencia[];
    motivo: MotivoCorreccionAsistencia;
    modificadoPorCuentaId: string;
    fechaHoraUtc: FechaHoraUtc;
    modalidadRemuneracion?: ModalidadRemuneracion;
}

export class Asistencia {
    private _intervalos: IntervaloAsistencia[] = [];
    private _versiones: VersionAsistencia[] = [];
    private _estado: EstadoAsistencia;
    private _resultado: ResultadoAsistencia;

    private constructor(
        public readonly id: IdentificadorUuid,
        public readonly empresaId: IdentificadorUuid,
        public readonly empleadoId: IdentificadorUuid,
        public readonly fecha: FechaCivil,
        estado: EstadoAsistencia,
        resultado: ResultadoAsistencia,
        intervalos: IntervaloAsistencia[] = [],
        versiones: VersionAsistencia[] = [],
    ) {
        this._estado = estado;
        this._resultado = resultado;
        this._intervalos = [...intervalos];
        this._versiones = [...versiones];
    }

    public static crearBorrador(props: PropsCrearBorradorAsistencia): Asistencia {
        if (!props.id || !props.empresaId || !props.empleadoId || !props.fecha || !props.resultado) {
            throw new ErrorAsistenciaInvalida('Faltan datos obligatorios para crear el borrador de asistencia.');
        }

        return new Asistencia(
            props.id,
            props.empresaId,
            props.empleadoId,
            props.fecha,
            EstadoAsistencia.BORRADOR,
            props.resultado,
            [],
            [],
        );
    }

    public static reconstituir(props: PropsReconstituirAsistencia): Asistencia {
        return new Asistencia(
            props.id,
            props.empresaId,
            props.empleadoId,
            props.fecha,
            props.estado,
            props.resultado,
            props.intervalos,
            props.versiones,
        );
    }

    public get estado(): EstadoAsistencia {
        return this._estado;
    }

    public get resultado(): ResultadoAsistencia {
        return this._resultado;
    }

    public get intervalos(): readonly IntervaloAsistencia[] {
        return Object.freeze([...this._intervalos]);
    }

    public get versiones(): readonly VersionAsistencia[] {
        return Object.freeze([...this._versiones]);
    }

    public agregarIntervalo(nuevoIntervalo: IntervaloAsistencia): void {
        this.asegurarEnBorrador();

        for (const existente of this._intervalos) {
            if (existente.seSuperponeCon(nuevoIntervalo)) {
                throw new ErrorIntervalosSuperpuestos();
            }
        }

        this._intervalos.push(nuevoIntervalo);
    }

    public eliminarIntervalo(intervaloId: string): void {
        this.asegurarEnBorrador();
        this._intervalos = this._intervalos.filter((i) => i.id !== intervaloId);
    }

    public confirmar(cuentaId: string, fechaHoraUtc: FechaHoraUtc, modalidadRemuneracion?: ModalidadRemuneracion): void {
        this.asegurarEnBorrador();

        if (modalidadRemuneracion === ModalidadRemuneracion.POR_HORA && this._intervalos.length === 0) {
            throw new ErrorIntervalosObligatoriosPorHora();
        }

        this._estado = EstadoAsistencia.CONFIRMADA;

        const version1 = VersionAsistencia.crear({
            numeroVersion: 1,
            resultado: this._resultado,
            intervalos: [...this._intervalos],
            motivoCorreccion: null,
            modificadoPorCuentaId: cuentaId,
            fechaHoraUtc,
        });

        this._versiones.push(version1);
    }

    public corregir(props: PropsCorregirAsistencia): void {
        if (this._estado !== EstadoAsistencia.CONFIRMADA) {
            throw new ErrorAsistenciaInvalida('Solo se puede corregir una asistencia que ya esté confirmada.');
        }

        if (!props.motivo || !(props.motivo instanceof MotivoCorreccionAsistencia)) {
            throw new ErrorMotivoCorreccionRequerido();
        }

        if (props.modalidadRemuneracion === ModalidadRemuneracion.POR_HORA && props.nuevosIntervalos.length === 0) {
            throw new ErrorIntervalosObligatoriosPorHora();
        }

        // Validar no superposición entre los nuevos intervalos
        for (let i = 0; i < props.nuevosIntervalos.length; i++) {
            for (let j = i + 1; j < props.nuevosIntervalos.length; j++) {
                if (props.nuevosIntervalos[i].seSuperponeCon(props.nuevosIntervalos[j])) {
                    throw new ErrorIntervalosSuperpuestos();
                }
            }
        }

        this._resultado = props.nuevoResultado;
        this._intervalos = [...props.nuevosIntervalos];

        const nuevaVersion = VersionAsistencia.crear({
            numeroVersion: this._versiones.length + 1,
            resultado: props.nuevoResultado,
            intervalos: [...props.nuevosIntervalos],
            motivoCorreccion: props.motivo,
            modificadoPorCuentaId: props.modificadoPorCuentaId,
            fechaHoraUtc: props.fechaHoraUtc,
        });

        this._versiones.push(nuevaVersion);
    }

    public horasTotales(): number {
        return this._intervalos.reduce((total, i) => total + i.duracionHoras(), 0);
    }

    public minutosTotales(): number {
        return this._intervalos.reduce((total, i) => total + i.duracionMinutos(), 0);
    }

    private asegurarEnBorrador(): void {
        if (this._estado === EstadoAsistencia.CONFIRMADA) {
            throw new ErrorAsistenciaYaConfirmada();
        }
    }
}
