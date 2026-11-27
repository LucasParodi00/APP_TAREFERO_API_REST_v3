import { v7 as uuidv7 } from 'uuid';
import { EstadoConsumoLabor } from '../enumeraciones/estado-consumo-labor.enum';
import { ErrorTenantInvalido, ErrorContextoInvalido, ErrorConsumoInvalido } from '../errores/errores-labores';

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PropsCrearConsumoLabor {
    id?: string;
    empresaId: string;
    versionEjecucionId?: string | null;
    articuloId: string;
    almacenId: string;
    partidaId?: string | null;
    cantidad: number;
    unidadId: string;
}

export interface PropsReconstituirConsumoLabor {
    id: string;
    empresaId: string;
    versionEjecucionId: string | null;
    articuloId: string;
    almacenId: string;
    partidaId: string | null;
    cantidad: number;
    unidadId: string;
    estado: EstadoConsumoLabor;
    movimientoInventarioId: string | null;
    motivoRechazo: string | null;
    declaradoEn: Date;
}

export class ConsumoLabor {
    private readonly _id: string;
    private readonly _empresaId: string;
    private _versionEjecucionId: string | null;
    private readonly _articuloId: string;
    private readonly _almacenId: string;
    private readonly _partidaId: string | null;
    private readonly _cantidad: number;
    private readonly _unidadId: string;
    private _estado: EstadoConsumoLabor;
    private _movimientoInventarioId: string | null;
    private _motivoRechazo: string | null;
    private readonly _declaradoEn: Date;

    private constructor(props: PropsReconstituirConsumoLabor) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._versionEjecucionId = props.versionEjecucionId;
        this._articuloId = props.articuloId;
        this._almacenId = props.almacenId;
        this._partidaId = props.partidaId;
        this._cantidad = props.cantidad;
        this._unidadId = props.unidadId;
        this._estado = props.estado;
        this._movimientoInventarioId = props.movimientoInventarioId;
        this._motivoRechazo = props.motivoRechazo;
        this._declaradoEn = props.declaradoEn;
    }

    static crear(props: PropsCrearConsumoLabor): ConsumoLabor {
        if (!props.empresaId || typeof props.empresaId !== 'string' || !FORMATO_UUID.test(props.empresaId.trim())) {
            throw new ErrorTenantInvalido('La Empresa informada no es un identificador UUID válido.');
        }

        if (!props.articuloId || typeof props.articuloId !== 'string' || !FORMATO_UUID.test(props.articuloId.trim())) {
            throw new ErrorContextoInvalido('El articuloId informado no es un identificador UUID válido.');
        }

        if (!props.almacenId || typeof props.almacenId !== 'string' || !FORMATO_UUID.test(props.almacenId.trim())) {
            throw new ErrorContextoInvalido('El almacenId informado no es un identificador UUID válido.');
        }

        if (!props.unidadId || typeof props.unidadId !== 'string' || !FORMATO_UUID.test(props.unidadId.trim())) {
            throw new ErrorContextoInvalido('El unidadId informado no es un identificador UUID válido.');
        }

        if (typeof props.cantidad !== 'number' || isNaN(props.cantidad) || props.cantidad <= 0) {
            throw new ErrorConsumoInvalido('La cantidad consumida debe ser mayor a cero (LAB-BR-021).');
        }

        return new ConsumoLabor({
            id: props.id ?? uuidv7(),
            empresaId: props.empresaId.trim().toLowerCase(),
            versionEjecucionId: props.versionEjecucionId ? props.versionEjecucionId.trim().toLowerCase() : null,
            articuloId: props.articuloId.trim().toLowerCase(),
            almacenId: props.almacenId.trim().toLowerCase(),
            partidaId: props.partidaId ? props.partidaId.trim().toLowerCase() : null,
            cantidad: Number(props.cantidad.toFixed(4)),
            unidadId: props.unidadId.trim().toLowerCase(),
            estado: EstadoConsumoLabor.DECLARADO,
            movimientoInventarioId: null,
            motivoRechazo: null,
            declaradoEn: new Date(),
        });
    }

    static reconstituir(props: PropsReconstituirConsumoLabor): ConsumoLabor {
        return new ConsumoLabor(props);
    }

    marcarConfirmado(movimientoInventarioId?: string | null): void {
        this._estado = EstadoConsumoLabor.CONFIRMADO;
        if (movimientoInventarioId) {
            this._movimientoInventarioId = movimientoInventarioId;
        }
    }

    marcarRechazado(motivoRechazo: string): void {
        this._estado = EstadoConsumoLabor.RECHAZADO;
        this._motivoRechazo = motivoRechazo;
    }

    // Getters
    get id(): string {
        return this._id;
    }
    get empresaId(): string {
        return this._empresaId;
    }
    get versionEjecucionId(): string | null {
        return this._versionEjecucionId;
    }
    setVersionEjecucionId(id: string): void {
        this._versionEjecucionId = id;
    }
    get articuloId(): string {
        return this._articuloId;
    }
    get almacenId(): string {
        return this._almacenId;
    }
    get partidaId(): string | null {
        return this._partidaId;
    }
    get cantidad(): number {
        return this._cantidad;
    }
    get unidadId(): string {
        return this._unidadId;
    }
    get estado(): EstadoConsumoLabor {
        return this._estado;
    }
    get movimientoInventarioId(): string | null {
        return this._movimientoInventarioId;
    }
    get motivoRechazo(): string | null {
        return this._motivoRechazo;
    }
    get declaradoEn(): Date {
        return this._declaradoEn;
    }
}
