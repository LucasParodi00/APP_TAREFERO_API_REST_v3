import { v7 as uuidv7 } from 'uuid';
import { TipoEvidenciaLabor } from '../enumeraciones/tipo-evidencia-labor.enum';
import { ErrorTenantInvalido, ErrorContextoInvalido } from '../errores/errores-labores';

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PropsCrearEvidenciaLabor {
    id?: string;
    empresaId: string;
    ordenLaborId?: string | null;
    ejecucionLaborId?: string | null;
    archivoId: string;
    tipo: TipoEvidenciaLabor;
    descripcion?: string | null;
}

export interface PropsReconstituirEvidenciaLabor {
    id: string;
    empresaId: string;
    ordenLaborId: string | null;
    ejecucionLaborId: string | null;
    archivoId: string;
    tipo: TipoEvidenciaLabor;
    descripcion: string | null;
    incorporadoEn: Date;
}

export class EvidenciaLabor {
    private readonly _id: string;
    private readonly _empresaId: string;
    private _ordenLaborId: string | null;
    private _ejecucionLaborId: string | null;
    private readonly _archivoId: string;
    private readonly _tipo: TipoEvidenciaLabor;
    private readonly _descripcion: string | null;
    private readonly _incorporadoEn: Date;

    private constructor(props: PropsReconstituirEvidenciaLabor) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._ordenLaborId = props.ordenLaborId;
        this._ejecucionLaborId = props.ejecucionLaborId;
        this._archivoId = props.archivoId;
        this._tipo = props.tipo;
        this._descripcion = props.descripcion;
        this._incorporadoEn = props.incorporadoEn;
    }

    static crear(props: PropsCrearEvidenciaLabor): EvidenciaLabor {
        if (!props.empresaId || typeof props.empresaId !== 'string' || !FORMATO_UUID.test(props.empresaId.trim())) {
            throw new ErrorTenantInvalido('La Empresa informada no es un identificador UUID válido.');
        }

        if (!props.archivoId || typeof props.archivoId !== 'string' || !FORMATO_UUID.test(props.archivoId.trim())) {
            throw new ErrorContextoInvalido('El archivoId informado no es un identificador UUID válido.');
        }

        if (!props.tipo || !Object.values(TipoEvidenciaLabor).includes(props.tipo)) {
            throw new ErrorContextoInvalido('El tipo de evidencia informado no es válido.');
        }

        const descripcion = props.descripcion?.trim() || null;
        if (descripcion && descripcion.length > 1000) {
            throw new ErrorContextoInvalido('La descripción de la evidencia no puede superar los 1000 caracteres.');
        }

        return new EvidenciaLabor({
            id: props.id ?? uuidv7(),
            empresaId: props.empresaId.trim().toLowerCase(),
            ordenLaborId: props.ordenLaborId ? props.ordenLaborId.trim().toLowerCase() : null,
            ejecucionLaborId: props.ejecucionLaborId ? props.ejecucionLaborId.trim().toLowerCase() : null,
            archivoId: props.archivoId.trim().toLowerCase(),
            tipo: props.tipo,
            descripcion,
            incorporadoEn: new Date(),
        });
    }

    static reconstituir(props: PropsReconstituirEvidenciaLabor): EvidenciaLabor {
        return new EvidenciaLabor(props);
    }

    get id(): string {
        return this._id;
    }

    get empresaId(): string {
        return this._empresaId;
    }

    get ordenLaborId(): string | null {
        return this._ordenLaborId;
    }

    setOrdenLaborId(id: string): void {
        this._ordenLaborId = id;
    }

    get ejecucionLaborId(): string | null {
        return this._ejecucionLaborId;
    }

    setEjecucionLaborId(id: string): void {
        this._ejecucionLaborId = id;
    }

    get archivoId(): string {
        return this._archivoId;
    }

    get tipo(): TipoEvidenciaLabor {
        return this._tipo;
    }

    get descripcion(): string | null {
        return this._descripcion;
    }

    get incorporadoEn(): Date {
        return this._incorporadoEn;
    }
}
