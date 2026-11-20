import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCultivo } from '../enumeraciones';
import { CodigoCultivo, NombreCultivo } from '../objetos-valor';
import { ErrorCultivoDuplicado, ErrorRegistroHistoricoEnUso } from '../errores';

export interface PropiedadesCultivo {
    id: IdentificadorUuid;
    codigo: CodigoCultivo;
    nombre: NombreCultivo;
    descripcion?: string | null;
    estado?: EstadoCultivo;
    fechaCreacion?: Date;
    fechaActualizacion?: Date;
}

export interface ModificarCultivoParams {
    nombre?: NombreCultivo;
    descripcion?: string | null;
}

export class Cultivo {
    private readonly _id: IdentificadorUuid;
    private readonly _codigo: CodigoCultivo;
    private _nombre: NombreCultivo;
    private _descripcion: string | null;
    private _estado: EstadoCultivo;
    private readonly _fechaCreacion: Date;
    private _fechaActualizacion: Date;

    private constructor(props: PropiedadesCultivo) {
        this._id = props.id;
        this._codigo = props.codigo;
        this._nombre = props.nombre;
        this._descripcion = props.descripcion ? props.descripcion.trim() : null;
        this._estado = props.estado ?? EstadoCultivo.ACTIVO;
        this._fechaCreacion = props.fechaCreacion ?? new Date();
        this._fechaActualizacion = props.fechaActualizacion ?? new Date();

        if (this._descripcion && this._descripcion.length > 1000) {
            throw new ErrorCultivoDuplicado('La descripción del cultivo no puede superar los 1000 caracteres.');
        }
    }

    public static crear(props: PropiedadesCultivo): Cultivo {
        return new Cultivo(props);
    }

    public static reconstituir(props: PropiedadesCultivo): Cultivo {
        return new Cultivo(props);
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get codigo(): CodigoCultivo {
        return this._codigo;
    }

    public get nombre(): NombreCultivo {
        return this._nombre;
    }

    public get descripcion(): string | null {
        return this._descripcion;
    }

    public get estado(): EstadoCultivo {
        return this._estado;
    }

    public get fechaCreacion(): Date {
        return this._fechaCreacion;
    }

    public get fechaActualizacion(): Date {
        return this._fechaActualizacion;
    }

    public estaActivo(): boolean {
        return this._estado === EstadoCultivo.ACTIVO;
    }

    public modificar(params: ModificarCultivoParams): void {
        const desc =
            params.descripcion !== undefined ? (params.descripcion ? params.descripcion.trim() : null) : this._descripcion;
        if (desc && desc.length > 1000) {
            throw new ErrorCultivoDuplicado('La descripción del cultivo no puede superar los 1000 caracteres.');
        }
        if (params.nombre) {
            this._nombre = params.nombre;
        }
        this._descripcion = desc;
        this._fechaActualizacion = new Date();
    }

    public inactivar(): void {
        this._estado = EstadoCultivo.INACTIVO;
        this._fechaActualizacion = new Date();
    }

    public reactivar(): void {
        this._estado = EstadoCultivo.ACTIVO;
        this._fechaActualizacion = new Date();
    }

    public validarEliminacion(tieneReferenciasHistoricas: boolean): void {
        if (tieneReferenciasHistoricas) {
            throw new ErrorRegistroHistoricoEnUso(
                'No se puede eliminar un cultivo con referencias históricas; debe inactivarse.',
            );
        }
    }
}
