import { v7 as uuidv7 } from 'uuid';
import { IntervaloTiempo } from '../objetos-valor/intervalo-tiempo.vo';

export interface PropsCrearIntervaloParticipacion {
    id?: string;
    participacionId?: string | null;
    intervalo: IntervaloTiempo;
}

export class IntervaloParticipacion {
    private readonly _id: string;
    private _participacionId: string | null;
    private readonly _intervalo: IntervaloTiempo;

    constructor(props: PropsCrearIntervaloParticipacion) {
        this._id = props.id ?? uuidv7();
        this._participacionId = props.participacionId ?? null;
        this._intervalo = props.intervalo;
    }

    get id(): string {
        return this._id;
    }

    get participacionId(): string | null {
        return this._participacionId;
    }

    setParticipacionId(id: string): void {
        this._participacionId = id;
    }

    get intervalo(): IntervaloTiempo {
        return this._intervalo;
    }

    get inicio(): Date {
        return this._intervalo.inicio;
    }

    get fin(): Date | null {
        return this._intervalo.fin;
    }

    horas(): number | null {
        return this._intervalo.duracionHoras();
    }
}
