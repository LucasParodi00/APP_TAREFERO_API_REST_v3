import { v7 as uuidv7 } from 'uuid';
import { TipoAsignacionOrden } from '../enumeraciones/tipo-asignacion-orden.enum';
import { ErrorTenantInvalido, ErrorAsignacionInvalida } from '../errores/errores-labores';

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PropsCrearAsignacionOrden {
    id?: string;
    empresaId: string;
    ordenLaborId?: string | null;
    tipoAsignacion: TipoAsignacionOrden;
    empleadoId?: string | null;
    cuadrillaId?: string | null;
}

export interface PropsReconstituirAsignacionOrden {
    id: string;
    empresaId: string;
    ordenLaborId: string | null;
    tipoAsignacion: TipoAsignacionOrden;
    empleadoId: string | null;
    cuadrillaId: string | null;
    creadoEn: Date;
}

export class AsignacionOrden {
    private readonly _id: string;
    private readonly _empresaId: string;
    private _ordenLaborId: string | null;
    private readonly _tipoAsignacion: TipoAsignacionOrden;
    private readonly _empleadoId: string | null;
    private readonly _cuadrillaId: string | null;
    private readonly _creadoEn: Date;

    private constructor(props: PropsReconstituirAsignacionOrden) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._ordenLaborId = props.ordenLaborId;
        this._tipoAsignacion = props.tipoAsignacion;
        this._empleadoId = props.empleadoId;
        this._cuadrillaId = props.cuadrillaId;
        this._creadoEn = props.creadoEn;
    }

    static crear(props: PropsCrearAsignacionOrden): AsignacionOrden {
        if (!props.empresaId || typeof props.empresaId !== 'string' || !FORMATO_UUID.test(props.empresaId.trim())) {
            throw new ErrorTenantInvalido('La Empresa informada no es un identificador UUID válido.');
        }

        if (props.tipoAsignacion === TipoAsignacionOrden.EMPLEADO) {
            if (!props.empleadoId || typeof props.empleadoId !== 'string' || !FORMATO_UUID.test(props.empleadoId.trim())) {
                throw new ErrorAsignacionInvalida('Para una asignación de tipo EMPLEADO, debe indicarse un empleadoId válido.');
            }
            if (props.cuadrillaId) {
                throw new ErrorAsignacionInvalida('Una asignación no puede tener empleadoId y cuadrillaId simultáneamente.');
            }
        } else if (props.tipoAsignacion === TipoAsignacionOrden.CUADRILLA) {
            if (!props.cuadrillaId || typeof props.cuadrillaId !== 'string' || !FORMATO_UUID.test(props.cuadrillaId.trim())) {
                throw new ErrorAsignacionInvalida('Para una asignación de tipo CUADRILLA, debe indicarse un cuadrillaId válido.');
            }
            if (props.empleadoId) {
                throw new ErrorAsignacionInvalida('Una asignación no puede tener empleadoId y cuadrillaId simultáneamente.');
            }
        } else {
            throw new ErrorAsignacionInvalida('Tipo de asignación desconocido o inválido.');
        }

        return new AsignacionOrden({
            id: props.id ?? uuidv7(),
            empresaId: props.empresaId.trim().toLowerCase(),
            ordenLaborId: props.ordenLaborId ? props.ordenLaborId.trim().toLowerCase() : null,
            tipoAsignacion: props.tipoAsignacion,
            empleadoId: props.tipoAsignacion === TipoAsignacionOrden.EMPLEADO ? props.empleadoId!.trim().toLowerCase() : null,
            cuadrillaId: props.tipoAsignacion === TipoAsignacionOrden.CUADRILLA ? props.cuadrillaId!.trim().toLowerCase() : null,
            creadoEn: new Date(),
        });
    }

    static reconstituir(props: PropsReconstituirAsignacionOrden): AsignacionOrden {
        return new AsignacionOrden(props);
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

    get tipoAsignacion(): TipoAsignacionOrden {
        return this._tipoAsignacion;
    }

    get empleadoId(): string | null {
        return this._empleadoId;
    }

    get cuadrillaId(): string | null {
        return this._cuadrillaId;
    }

    get creadoEn(): Date {
        return this._creadoEn;
    }
}
