import { TipoEventoHecho } from '../enumeraciones/tipo-evento-hecho.enum';
import { MotivoModificacion } from '../objetos-valor/motivo-modificacion.vo';
import { ErrorHechoHistoricoInmutableException } from '../errores/errores-cosechas';

export interface ParametrosCrearEventoHecho {
    id: string;
    hechoProductivoId: string;
    versionAfectadaId: string;
    versionSustitutaId: string | null;
    tipo: TipoEventoHecho;
    actorCuentaId: string;
    fecha: Date;
    motivo: MotivoModificacion;
}

export class EventoHechoProductivo {
    private readonly _id: string;
    private readonly _hechoProductivoId: string;
    private readonly _versionAfectadaId: string;
    private readonly _versionSustitutaId: string | null;
    private readonly _tipo: TipoEventoHecho;
    private readonly _actorCuentaId: string;
    private readonly _fecha: Date;
    private readonly _motivo: MotivoModificacion;

    constructor(params: ParametrosCrearEventoHecho) {
        if (!params.id || typeof params.id !== 'string') {
            throw new ErrorHechoHistoricoInmutableException('El identificador del evento de auditoría es obligatorio.');
        }
        if (!params.hechoProductivoId) {
            throw new ErrorHechoHistoricoInmutableException('El hecho productivo asociado al evento es obligatorio.');
        }
        if (!params.versionAfectadaId) {
            throw new ErrorHechoHistoricoInmutableException('La versión afectada por el evento es obligatoria.');
        }
        if (!params.actorCuentaId) {
            throw new ErrorHechoHistoricoInmutableException('El actor que realiza la modificación o anulación es obligatorio.');
        }

        this._id = params.id;
        this._hechoProductivoId = params.hechoProductivoId;
        this._versionAfectadaId = params.versionAfectadaId;
        this._versionSustitutaId = params.versionSustitutaId;
        this._tipo = params.tipo;
        this._actorCuentaId = params.actorCuentaId;
        this._fecha = params.fecha;
        this._motivo = params.motivo;
    }

    get id(): string {
        return this._id;
    }

    get hechoProductivoId(): string {
        return this._hechoProductivoId;
    }

    get versionAfectadaId(): string {
        return this._versionAfectadaId;
    }

    get versionSustitutaId(): string | null {
        return this._versionSustitutaId;
    }

    get tipo(): TipoEventoHecho {
        return this._tipo;
    }

    get actorCuentaId(): string {
        return this._actorCuentaId;
    }

    get fecha(): Date {
        return new Date(this._fecha.getTime());
    }

    get motivo(): MotivoModificacion {
        return this._motivo;
    }
}
