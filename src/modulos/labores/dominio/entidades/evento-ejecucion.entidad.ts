import { v7 as uuidv7 } from 'uuid';
import { TipoEventoEjecucion } from '../enumeraciones/tipo-evento-ejecucion.enum';
import { ErrorTenantInvalido, ErrorContextoInvalido } from '../errores/errores-labores';

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PropsCrearEventoEjecucion {
    id?: string;
    empresaId: string;
    ejecucionLaborId: string;
    tipoEvento: TipoEventoEjecucion;
    cuentaId: string;
    motivo?: string | null;
}

export interface PropsReconstituirEventoEjecucion {
    id: string;
    empresaId: string;
    ejecucionLaborId: string;
    tipoEvento: TipoEventoEjecucion;
    ocurridoEn: Date;
    cuentaId: string;
    motivo: string | null;
}

export class EventoEjecucion {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _ejecucionLaborId: string;
    private readonly _tipoEvento: TipoEventoEjecucion;
    private readonly _ocurridoEn: Date;
    private readonly _cuentaId: string;
    private readonly _motivo: string | null;

    private constructor(props: PropsReconstituirEventoEjecucion) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._ejecucionLaborId = props.ejecucionLaborId;
        this._tipoEvento = props.tipoEvento;
        this._ocurridoEn = props.ocurridoEn;
        this._cuentaId = props.cuentaId;
        this._motivo = props.motivo;
    }

    static crear(props: PropsCrearEventoEjecucion): EventoEjecucion {
        if (!props.empresaId || typeof props.empresaId !== 'string' || !FORMATO_UUID.test(props.empresaId.trim())) {
            throw new ErrorTenantInvalido('La Empresa informada no es un identificador UUID válido.');
        }

        if (
            !props.ejecucionLaborId ||
            typeof props.ejecucionLaborId !== 'string' ||
            !FORMATO_UUID.test(props.ejecucionLaborId.trim())
        ) {
            throw new ErrorContextoInvalido('El ejecucionLaborId informado no es un identificador UUID válido.');
        }

        if (!props.cuentaId || typeof props.cuentaId !== 'string' || !FORMATO_UUID.test(props.cuentaId.trim())) {
            throw new ErrorContextoInvalido('El cuentaId informado no es un identificador UUID válido.');
        }

        return new EventoEjecucion({
            id: props.id ?? uuidv7(),
            empresaId: props.empresaId.trim().toLowerCase(),
            ejecucionLaborId: props.ejecucionLaborId.trim().toLowerCase(),
            tipoEvento: props.tipoEvento,
            ocurridoEn: new Date(),
            cuentaId: props.cuentaId.trim().toLowerCase(),
            motivo: props.motivo ? props.motivo.trim() : null,
        });
    }

    static reconstituir(props: PropsReconstituirEventoEjecucion): EventoEjecucion {
        return new EventoEjecucion(props);
    }

    get id(): string {
        return this._id;
    }
    get empresaId(): string {
        return this._empresaId;
    }
    get ejecucionLaborId(): string {
        return this._ejecucionLaborId;
    }
    get tipoEvento(): TipoEventoEjecucion {
        return this._tipoEvento;
    }
    get ocurridoEn(): Date {
        return this._ocurridoEn;
    }
    get cuentaId(): string {
        return this._cuentaId;
    }
    get motivo(): string | null {
        return this._motivo;
    }
}
