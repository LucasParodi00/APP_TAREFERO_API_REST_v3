import { ErrorEvidenciaInvalida } from '../errores/errores-observaciones';

export interface ParametrosCrearEvidencia {
    id: string;
    empresaId: string;
    observacionId: string;
    archivoId: string;
    descripcion?: string | null;
    vinculadoPorCuentaId: string;
    vinculadoEn?: Date;
}

export interface PropiedadesEvidenciaObservacion {
    id: string;
    empresaId: string;
    observacionId: string;
    archivoId: string;
    descripcion: string | null;
    vinculadoPorCuentaId: string;
    vinculadoEn: Date;
}

export class EvidenciaObservacion {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _observacionId: string;
    private readonly _archivoId: string;
    private readonly _descripcion: string | null;
    private readonly _vinculadoPorCuentaId: string;
    private readonly _vinculadoEn: Date;

    private constructor(props: PropiedadesEvidenciaObservacion) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._observacionId = props.observacionId;
        this._archivoId = props.archivoId;
        this._descripcion = props.descripcion;
        this._vinculadoPorCuentaId = props.vinculadoPorCuentaId;
        this._vinculadoEn = props.vinculadoEn;
    }

    public static crear(params: ParametrosCrearEvidencia): EvidenciaObservacion {
        EvidenciaObservacion.validarId(params.id);
        EvidenciaObservacion.validarEmpresaId(params.empresaId);
        EvidenciaObservacion.validarObservacionId(params.observacionId);
        EvidenciaObservacion.validarArchivoId(params.archivoId);

        let desc: string | null = null;
        if (params.descripcion) {
            const limpio = params.descripcion.trim();
            if (limpio.length > 300) {
                throw new ErrorEvidenciaInvalida('La descripción de la evidencia no puede superar los 300 caracteres.');
            }
            desc = limpio.length > 0 ? limpio : null;
        }

        return new EvidenciaObservacion({
            id: params.id,
            empresaId: params.empresaId,
            observacionId: params.observacionId,
            archivoId: params.archivoId,
            descripcion: desc,
            vinculadoPorCuentaId: params.vinculadoPorCuentaId,
            vinculadoEn: params.vinculadoEn ?? new Date(),
        });
    }

    public static reconstituir(props: PropiedadesEvidenciaObservacion): EvidenciaObservacion {
        return new EvidenciaObservacion(props);
    }

    get id(): string {
        return this._id;
    }

    get empresaId(): string {
        return this._empresaId;
    }

    get observacionId(): string {
        return this._observacionId;
    }

    get archivoId(): string {
        return this._archivoId;
    }

    get descripcion(): string | null {
        return this._descripcion;
    }

    get vinculadoPorCuentaId(): string {
        return this._vinculadoPorCuentaId;
    }

    get vinculadoEn(): Date {
        return this._vinculadoEn;
    }

    private static validarId(id: string): void {
        if (!id || typeof id !== 'string' || id.trim().length === 0) {
            throw new ErrorEvidenciaInvalida('El identificador de evidencia es obligatorio.');
        }
    }

    private static validarEmpresaId(empresaId: string): void {
        if (!empresaId || typeof empresaId !== 'string' || empresaId.trim().length === 0) {
            throw new ErrorEvidenciaInvalida('El identificador de empresa es obligatorio.');
        }
    }

    private static validarObservacionId(observacionId: string): void {
        if (!observacionId || typeof observacionId !== 'string' || observacionId.trim().length === 0) {
            throw new ErrorEvidenciaInvalida('El identificador de observación es obligatorio.');
        }
    }

    private static validarArchivoId(archivoId: string): void {
        if (!archivoId || typeof archivoId !== 'string' || archivoId.trim().length === 0) {
            throw new ErrorEvidenciaInvalida('El identificador de archivo privado es obligatorio.');
        }
    }
}
