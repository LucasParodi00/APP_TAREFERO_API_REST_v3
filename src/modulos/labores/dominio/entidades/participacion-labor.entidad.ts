import { v7 as uuidv7 } from 'uuid';
import { IntervaloParticipacion } from './intervalo-participacion.entidad';
import { PorcentajeOperativo } from '../objetos-valor/porcentaje-operativo.vo';
import { CantidadIndividual } from '../objetos-valor/cantidad-individual.vo';
import { ErrorTenantInvalido, ErrorContextoInvalido, ErrorIntervaloSuperpuesto } from '../errores/errores-labores';

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PropsCrearParticipacionLabor {
    id?: string;
    empresaId: string;
    versionEjecucionId?: string | null;
    empleadoId: string;
    cuadrillaId?: string | null;
    porcentajeOperativo?: PorcentajeOperativo | null;
    cantidadIndividual?: CantidadIndividual | null;
    intervalos?: IntervaloParticipacion[];
}

export interface PropsReconstituirParticipacionLabor {
    id: string;
    empresaId: string;
    versionEjecucionId: string | null;
    empleadoId: string;
    cuadrillaId: string | null;
    porcentajeOperativo: PorcentajeOperativo | null;
    cantidadIndividual: CantidadIndividual | null;
    intervalos: IntervaloParticipacion[];
}

export class ParticipacionLabor {
    private readonly _id: string;
    private readonly _empresaId: string;
    private _versionEjecucionId: string | null;
    private readonly _empleadoId: string;
    private readonly _cuadrillaId: string | null;
    private _porcentajeOperativo: PorcentajeOperativo | null;
    private _cantidadIndividual: CantidadIndividual | null;
    private _intervalos: IntervaloParticipacion[];

    private constructor(props: PropsReconstituirParticipacionLabor) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._versionEjecucionId = props.versionEjecucionId;
        this._empleadoId = props.empleadoId;
        this._cuadrillaId = props.cuadrillaId;
        this._porcentajeOperativo = props.porcentajeOperativo;
        this._cantidadIndividual = props.cantidadIndividual;
        this._intervalos = props.intervalos;
    }

    static crear(props: PropsCrearParticipacionLabor): ParticipacionLabor {
        if (!props.empresaId || typeof props.empresaId !== 'string' || !FORMATO_UUID.test(props.empresaId.trim())) {
            throw new ErrorTenantInvalido('La Empresa informada no es un identificador UUID válido.');
        }

        if (!props.empleadoId || typeof props.empleadoId !== 'string' || !FORMATO_UUID.test(props.empleadoId.trim())) {
            throw new ErrorContextoInvalido('El empleadoId informado no es un identificador UUID válido.');
        }

        const id = props.id ?? uuidv7();
        const intervalos = props.intervalos ?? [];

        // Validar no superposición entre intervalos (LAB-BR-013)
        ParticipacionLabor.validarSuperposicion(intervalos);

        for (const int of intervalos) {
            int.setParticipacionId(id);
        }

        return new ParticipacionLabor({
            id,
            empresaId: props.empresaId.trim().toLowerCase(),
            versionEjecucionId: props.versionEjecucionId ? props.versionEjecucionId.trim().toLowerCase() : null,
            empleadoId: props.empleadoId.trim().toLowerCase(),
            cuadrillaId: props.cuadrillaId ? props.cuadrillaId.trim().toLowerCase() : null,
            porcentajeOperativo: props.porcentajeOperativo ?? null,
            cantidadIndividual: props.cantidadIndividual ?? null,
            intervalos,
        });
    }

    static reconstituir(props: PropsReconstituirParticipacionLabor): ParticipacionLabor {
        return new ParticipacionLabor(props);
    }

    private static validarSuperposicion(intervalos: IntervaloParticipacion[]): void {
        for (let i = 0; i < intervalos.length; i++) {
            for (let j = i + 1; j < intervalos.length; j++) {
                if (intervalos[i].intervalo.seSuperponeCon(intervalos[j].intervalo)) {
                    throw new ErrorIntervaloSuperpuesto(
                        'Los intervalos de tiempo de un mismo participante no pueden superponerse (LAB-BR-013).',
                    );
                }
            }
        }
    }

    totalHoras(): number {
        let horas = 0;
        for (const int of this._intervalos) {
            const h = int.horas();
            if (h !== null) {
                horas += h;
            }
        }
        return Number(horas.toFixed(4));
    }

    // Getters y Setters
    get id(): string {
        return this._id;
    }
    get empresaId(): string {
        return this._empresaId;
    }
    get versionEjecucionId(): string | null {
        return this._versionEjecucionId;
    }
    setVersionEjecucionId(id: string): void {
        this._versionEjecucionId = id;
    }
    get empleadoId(): string {
        return this._empleadoId;
    }
    get cuadrillaId(): string | null {
        return this._cuadrillaId;
    }
    get porcentajeOperativo(): PorcentajeOperativo | null {
        return this._porcentajeOperativo;
    }
    get cantidadIndividual(): CantidadIndividual | null {
        return this._cantidadIndividual;
    }
    get intervalos(): IntervaloParticipacion[] {
        return [...this._intervalos];
    }
}
