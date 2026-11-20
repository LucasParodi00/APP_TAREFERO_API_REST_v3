import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoFenologicoEntidad } from '../enumeraciones';
import { CodigoEstadoFenologico, OrdenEstadoFenologico } from '../objetos-valor';
import {
    ErrorEstadoFenologicoInvalido,
    ErrorCodigoEstadoFenologicoInalterable,
    ErrorEstadoFenologicoInactivo,
    ErrorBorradoEstadoFenologicoNoPermitido,
} from '../errores';

export interface PropiedadesEstadoFenologico {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    cultivoId: IdentificadorUuid;
    codigo: CodigoEstadoFenologico;
    nombre: string;
    descripcion?: string | null;
    orden: OrdenEstadoFenologico;
    estado?: EstadoFenologicoEntidad;
}

export interface ModificarEstadoFenologicoParams {
    nombre: string;
    descripcion?: string | null;
}

export class EstadoFenologico {
    private readonly _id: IdentificadorUuid;
    private readonly _empresaId: IdentificadorUuid;
    private readonly _cultivoId: IdentificadorUuid;
    private readonly _codigo: CodigoEstadoFenologico;
    private _nombre: string;
    private _descripcion: string | null;
    private _orden: OrdenEstadoFenologico;
    private _estado: EstadoFenologicoEntidad;

    private constructor(props: PropiedadesEstadoFenologico) {
        if (!props.nombre || props.nombre.trim().length === 0 || props.nombre.length > 150) {
            throw new ErrorEstadoFenologicoInvalido(
                'El nombre del estado fenológico es obligatorio y debe tener entre 1 y 150 caracteres.',
            );
        }

        if (props.descripcion && props.descripcion.length > 1000) {
            throw new ErrorEstadoFenologicoInvalido('La descripción del estado fenológico no puede superar los 1000 caracteres.');
        }

        this._id = props.id;
        this._empresaId = props.empresaId;
        this._cultivoId = props.cultivoId;
        this._codigo = props.codigo;
        this._nombre = props.nombre.trim();
        this._descripcion = props.descripcion ? props.descripcion.trim() : null;
        this._orden = props.orden;
        this._estado = props.estado ?? EstadoFenologicoEntidad.ACTIVO;
    }

    public static crear(props: PropiedadesEstadoFenologico): EstadoFenologico {
        return new EstadoFenologico(props);
    }

    public static reconstituir(props: PropiedadesEstadoFenologico): EstadoFenologico {
        return new EstadoFenologico(props);
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get empresaId(): IdentificadorUuid {
        return this._empresaId;
    }

    public get cultivoId(): IdentificadorUuid {
        return this._cultivoId;
    }

    public get codigo(): CodigoEstadoFenologico {
        return this._codigo;
    }

    public get nombre(): string {
        return this._nombre;
    }

    public get descripcion(): string | null {
        return this._descripcion;
    }

    public get orden(): OrdenEstadoFenologico {
        return this._orden;
    }

    public get estado(): EstadoFenologicoEntidad {
        return this._estado;
    }

    public estaActivo(): boolean {
        return this._estado === EstadoFenologicoEntidad.ACTIVO;
    }

    public validarPertenencia(empresaId: IdentificadorUuid, cultivoId: IdentificadorUuid): void {
        if (!this._empresaId.equals(empresaId) || !this._cultivoId.equals(cultivoId)) {
            throw new ErrorEstadoFenologicoInvalido('El estado fenológico no pertenece a la Empresa y Cultivo autorizados.');
        }
    }

    public modificarDatos(params: ModificarEstadoFenologicoParams): void {
        if (!params.nombre || params.nombre.trim().length === 0 || params.nombre.length > 150) {
            throw new ErrorEstadoFenologicoInvalido(
                'El nombre del estado fenológico es obligatorio y debe tener entre 1 y 150 caracteres.',
            );
        }

        const desc =
            params.descripcion !== undefined ? (params.descripcion ? params.descripcion.trim() : null) : this._descripcion;
        if (desc && desc.length > 1000) {
            throw new ErrorEstadoFenologicoInvalido('La descripción del estado fenológico no puede superar los 1000 caracteres.');
        }

        this._nombre = params.nombre.trim();
        this._descripcion = desc;
    }

    public intentarModificarCodigo(nuevoCodigo: CodigoEstadoFenologico): void {
        if (!this._codigo.equals(nuevoCodigo)) {
            throw new ErrorCodigoEstadoFenologicoInalterable(
                'El código de un estado fenológico es inalterable tras su creación.',
            );
        }
    }

    public cambiarOrden(nuevoOrden: OrdenEstadoFenologico): void {
        this._orden = nuevoOrden;
    }

    public inactivar(): void {
        this._estado = EstadoFenologicoEntidad.INACTIVO;
    }

    public reactivar(): void {
        this._estado = EstadoFenologicoEntidad.ACTIVO;
    }

    public validarUsoNuevo(): void {
        if (!this.estaActivo()) {
            throw new ErrorEstadoFenologicoInactivo(
                'No se puede seleccionar un estado fenológico inactivo para un registro nuevo.',
            );
        }
    }

    public rechazarBorrado(): void {
        throw new ErrorBorradoEstadoFenologicoNoPermitido(
            'Ningún estado fenológico se elimina; toda baja debe ser una inactivación.',
        );
    }
}
