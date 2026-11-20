import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoVariedad } from '../enumeraciones';
import { CodigoVariedad, NombreVariedad } from '../objetos-valor';
import { ErrorVariedadInvalida, ErrorRegistroHistoricoEnUso } from '../errores';

export interface PropiedadesVariedad {
    id: IdentificadorUuid;
    cultivoId: IdentificadorUuid;
    codigo: CodigoVariedad;
    nombre: NombreVariedad;
    descripcion?: string | null;
    estado?: EstadoVariedad;
    fechaCreacion?: Date;
    fechaActualizacion?: Date;
}

export interface ModificarVariedadParams {
    nombre?: NombreVariedad;
    descripcion?: string | null;
}

export class Variedad {
    private readonly _id: IdentificadorUuid;
    private readonly _cultivoId: IdentificadorUuid;
    private readonly _codigo: CodigoVariedad;
    private _nombre: NombreVariedad;
    private _descripcion: string | null;
    private _estado: EstadoVariedad;
    private readonly _fechaCreacion: Date;
    private _fechaActualizacion: Date;

    private constructor(props: PropiedadesVariedad) {
        this._id = props.id;
        this._cultivoId = props.cultivoId;
        this._codigo = props.codigo;
        this._nombre = props.nombre;
        this._descripcion = props.descripcion ? props.descripcion.trim() : null;
        this._estado = props.estado ?? EstadoVariedad.ACTIVA;
        this._fechaCreacion = props.fechaCreacion ?? new Date();
        this._fechaActualizacion = props.fechaActualizacion ?? new Date();

        if (this._descripcion && this._descripcion.length > 1000) {
            throw new ErrorVariedadInvalida('La descripción de la variedad no puede superar los 1000 caracteres.');
        }
    }

    public static crear(props: PropiedadesVariedad): Variedad {
        return new Variedad(props);
    }

    public static reconstituir(props: PropiedadesVariedad): Variedad {
        return new Variedad(props);
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get cultivoId(): IdentificadorUuid {
        return this._cultivoId;
    }

    public get codigo(): CodigoVariedad {
        return this._codigo;
    }

    public get nombre(): NombreVariedad {
        return this._nombre;
    }

    public get descripcion(): string | null {
        return this._descripcion;
    }

    public get estado(): EstadoVariedad {
        return this._estado;
    }

    public get fechaCreacion(): Date {
        return this._fechaCreacion;
    }

    public get fechaActualizacion(): Date {
        return this._fechaActualizacion;
    }

    public estaActiva(): boolean {
        return this._estado === EstadoVariedad.ACTIVA;
    }

    public perteneceACultivo(cultivoId: IdentificadorUuid): boolean {
        return this._cultivoId.equals(cultivoId);
    }

    public modificar(params: ModificarVariedadParams): void {
        const desc =
            params.descripcion !== undefined ? (params.descripcion ? params.descripcion.trim() : null) : this._descripcion;
        if (desc && desc.length > 1000) {
            throw new ErrorVariedadInvalida('La descripción de la variedad no puede superar los 1000 caracteres.');
        }
        if (params.nombre) {
            this._nombre = params.nombre;
        }
        this._descripcion = desc;
        this._fechaActualizacion = new Date();
    }

    public inactivar(): void {
        this._estado = EstadoVariedad.INACTIVA;
        this._fechaActualizacion = new Date();
    }

    public reactivar(): void {
        this._estado = EstadoVariedad.ACTIVA;
        this._fechaActualizacion = new Date();
    }

    public validarEliminacion(tieneReferenciasHistoricas: boolean): void {
        if (tieneReferenciasHistoricas) {
            throw new ErrorRegistroHistoricoEnUso(
                'No se puede eliminar una variedad con referencias históricas; debe inactivarse.',
            );
        }
    }
}
