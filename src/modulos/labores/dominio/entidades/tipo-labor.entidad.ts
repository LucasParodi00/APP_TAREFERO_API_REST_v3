import { v7 as uuidv7 } from 'uuid';
import { CodigoTipoLabor } from '../objetos-valor/codigo-tipo-labor.vo';
import { NombreTipoLabor } from '../objetos-valor/nombre-tipo-labor.vo';
import { EstadoTipoLabor } from '../enumeraciones/estado-tipo-labor.enum';
import { TipoContextoRequerido } from '../enumeraciones/tipo-contexto-requerido.enum';
import { MagnitudConfiguracion } from './magnitud-configuracion.entidad';
import {
    ErrorTenantInvalido,
    ErrorTipoLaborInvalido,
    ErrorMagnitudRequerida,
    ErrorContextoInvalido,
} from '../errores/errores-labores';

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PropsCrearTipoLabor {
    id?: string;
    empresaId: string;
    codigo: CodigoTipoLabor;
    nombre: NombreTipoLabor;
    descripcion?: string | null;
    contextosRequeridos: TipoContextoRequerido[];
    magnitudes: MagnitudConfiguracion[];
}

export interface PropsModificarTipoLabor {
    nombre: NombreTipoLabor;
    descripcion?: string | null;
    contextosRequeridos: TipoContextoRequerido[];
    magnitudes: MagnitudConfiguracion[];
}

export interface PropsReconstituirTipoLabor {
    id: string;
    empresaId: string;
    codigo: CodigoTipoLabor;
    nombre: NombreTipoLabor;
    descripcion?: string | null;
    contextosRequeridos: TipoContextoRequerido[];
    magnitudes: MagnitudConfiguracion[];
    estado: EstadoTipoLabor;
    version: number;
    creadoEn: Date;
    actualizadoEn: Date;
}

export class TipoLabor {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _codigo: CodigoTipoLabor;
    private _nombre: NombreTipoLabor;
    private _descripcion: string | null;
    private _contextosRequeridos: TipoContextoRequerido[];
    private _magnitudes: MagnitudConfiguracion[];
    private _estado: EstadoTipoLabor;
    private _version: number;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;

    private constructor(props: PropsReconstituirTipoLabor) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._codigo = props.codigo;
        this._nombre = props.nombre;
        this._descripcion = props.descripcion ?? null;
        this._contextosRequeridos = props.contextosRequeridos;
        this._magnitudes = props.magnitudes;
        this._estado = props.estado;
        this._version = props.version;
        this._creadoEn = props.creadoEn;
        this._actualizadoEn = props.actualizadoEn;
    }

    static crear(props: PropsCrearTipoLabor): TipoLabor {
        if (!props.empresaId || typeof props.empresaId !== 'string' || !FORMATO_UUID.test(props.empresaId.trim())) {
            throw new ErrorTenantInvalido('La Empresa informada no es un identificador UUID válido.');
        }

        const descripcion = TipoLabor.validarDescripcion(props.descripcion);
        const contextos = TipoLabor.validarContextos(props.contextosRequeridos);
        const magnitudes = TipoLabor.validarMagnitudes(props.magnitudes);
        const ahora = new Date();

        return new TipoLabor({
            id: props.id ?? uuidv7(),
            empresaId: props.empresaId.trim().toLowerCase(),
            codigo: props.codigo,
            nombre: props.nombre,
            descripcion,
            contextosRequeridos: contextos,
            magnitudes,
            estado: EstadoTipoLabor.ACTIVO,
            version: 1,
            creadoEn: ahora,
            actualizadoEn: ahora,
        });
    }

    static reconstituir(props: PropsReconstituirTipoLabor): TipoLabor {
        return new TipoLabor(props);
    }

    modificar(props: PropsModificarTipoLabor): void {
        this._nombre = props.nombre;
        this._descripcion = TipoLabor.validarDescripcion(props.descripcion);
        this._contextosRequeridos = TipoLabor.validarContextos(props.contextosRequeridos);
        this._magnitudes = TipoLabor.validarMagnitudes(props.magnitudes);
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    inactivar(): void {
        if (this._estado !== EstadoTipoLabor.INACTIVO) {
            this._estado = EstadoTipoLabor.INACTIVO;
            this._version += 1;
            this._actualizadoEn = new Date();
        }
    }

    activar(): void {
        if (this._estado !== EstadoTipoLabor.ACTIVO) {
            this._estado = EstadoTipoLabor.ACTIVO;
            this._version += 1;
            this._actualizadoEn = new Date();
        }
    }

    eliminar(): void {
        throw new ErrorTipoLaborInvalido('No se permite la eliminación física de un Tipo de Labor (LAB-BR-002).');
    }

    private static validarDescripcion(descripcion?: string | null): string | null {
        if (descripcion === undefined || descripcion === null) {
            return null;
        }
        if (typeof descripcion !== 'string') {
            throw new ErrorTipoLaborInvalido('La descripción debe ser una cadena de texto.');
        }
        const recortada = descripcion.trim();
        if (recortada.length > 1000) {
            throw new ErrorTipoLaborInvalido('La descripción no puede superar los 1000 caracteres.');
        }
        return recortada.length === 0 ? null : recortada;
    }

    private static validarContextos(contextos: TipoContextoRequerido[]): TipoContextoRequerido[] {
        if (!Array.isArray(contextos)) {
            throw new ErrorContextoInvalido('Los contextos requeridos deben ser una lista.');
        }
        return Array.from(new Set(contextos));
    }

    private static validarMagnitudes(magnitudes: MagnitudConfiguracion[]): MagnitudConfiguracion[] {
        if (!Array.isArray(magnitudes)) {
            throw new ErrorMagnitudRequerida('Las magnitudes deben ser una lista.');
        }
        const tiposVistos = new Set<string>();
        for (const m of magnitudes) {
            if (tiposVistos.has(m.tipoMagnitud)) {
                throw new ErrorMagnitudRequerida(
                    `No se permite configurar múltiples veces la magnitud ${m.tipoMagnitud} en el mismo Tipo de Labor.`,
                );
            }
            tiposVistos.add(m.tipoMagnitud);
        }
        return magnitudes;
    }

    get id(): string {
        return this._id;
    }

    get empresaId(): string {
        return this._empresaId;
    }

    get codigo(): CodigoTipoLabor {
        return this._codigo;
    }

    get nombre(): NombreTipoLabor {
        return this._nombre;
    }

    get descripcion(): string | null {
        return this._descripcion;
    }

    get contextosRequeridos(): TipoContextoRequerido[] {
        return [...this._contextosRequeridos];
    }

    get magnitudes(): MagnitudConfiguracion[] {
        return [...this._magnitudes];
    }

    get estado(): EstadoTipoLabor {
        return this._estado;
    }

    get version(): number {
        return this._version;
    }

    get creadoEn(): Date {
        return this._creadoEn;
    }

    get actualizadoEn(): Date {
        return this._actualizadoEn;
    }
}
