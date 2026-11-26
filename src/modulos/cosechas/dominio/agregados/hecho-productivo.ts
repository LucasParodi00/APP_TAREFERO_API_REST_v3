import { VersionHechoProductivo } from '../entidades/version-hecho-productivo';
import { EventoHechoProductivo } from '../entidades/evento-hecho-productivo';
import { CantidadProductiva } from '../objetos-valor/cantidad-productiva.vo';
import { UnidadMedidaSnapshot } from '../objetos-valor/unidad-medida-snapshot.vo';
import { MotivoModificacion } from '../objetos-valor/motivo-modificacion.vo';
import { EstadoConfirmacionHecho } from '../enumeraciones/estado-confirmacion-hecho.enum';
import { TipoEventoHecho } from '../enumeraciones/tipo-evento-hecho.enum';
import {
    ErrorTenantInvalidoException,
    ErrorAtribucionIndividualInvalidaException,
    ErrorEstadoHechoInvalidoException,
} from '../errores/errores-cosechas';

export interface ParametrosRegistrarHecho {
    id: string;
    empresaId: string;
    origenCosechaProduccionId: string;
    empleadoId: string;
    cantidad: CantidadProductiva;
    unidad: UnidadMedidaSnapshot;
    creadoEn: Date;
    versionInicialId?: string;
}

export interface ParametrosCorregirHecho {
    nuevaVersionId: string;
    eventoId: string;
    nuevaCantidad: CantidadProductiva;
    nuevaUnidad: UnidadMedidaSnapshot;
    actorCuentaId: string;
    motivo: MotivoModificacion;
    fecha: Date;
}

export interface ParametrosAnularHecho {
    eventoId: string;
    actorCuentaId: string;
    motivo: MotivoModificacion;
    fecha: Date;
}

export interface ParametrosReconstituirHecho {
    id: string;
    empresaId: string;
    origenCosechaProduccionId: string;
    empleadoId: string;
    versiones: VersionHechoProductivo[];
    eventos: EventoHechoProductivo[];
    creadoEn: Date;
    actualizadoEn: Date;
}

export class HechoProductivo {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _origenCosechaProduccionId: string;
    private readonly _empleadoId: string;
    private readonly _versiones: VersionHechoProductivo[];
    private readonly _eventos: EventoHechoProductivo[];
    private _versionVigente: VersionHechoProductivo;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;

    private constructor(
        id: string,
        empresaId: string,
        origenCosechaProduccionId: string,
        empleadoId: string,
        versiones: VersionHechoProductivo[],
        eventos: EventoHechoProductivo[],
        creadoEn: Date,
        actualizadoEn: Date,
    ) {
        this._id = id;
        this._empresaId = empresaId;
        this._origenCosechaProduccionId = origenCosechaProduccionId;
        this._empleadoId = empleadoId;
        this._versiones = versiones;
        this._eventos = eventos;
        this._creadoEn = creadoEn;
        this._actualizadoEn = actualizadoEn;

        // La versión vigente es la de mayor número secuencial
        const ordenada = [...versiones].sort((a, b) => b.numero - a.numero);
        this._versionVigente = ordenada[0];
    }

    public static registrar(params: ParametrosRegistrarHecho): HechoProductivo {
        if (!params.empresaId || typeof params.empresaId !== 'string' || params.empresaId.trim().length === 0) {
            throw new ErrorTenantInvalidoException('La empresa es obligatoria para registrar el hecho productivo.');
        }

        if (!params.empleadoId || typeof params.empleadoId !== 'string' || params.empleadoId.trim().length === 0) {
            throw new ErrorAtribucionIndividualInvalidaException(
                'El hecho productivo debe estar atribuido a un único empleado identificado.',
            );
        }

        if (!params.origenCosechaProduccionId || params.origenCosechaProduccionId.trim().length === 0) {
            throw new ErrorAtribucionIndividualInvalidaException('El origen de la producción o cosecha es obligatorio.');
        }

        const versionInicial = new VersionHechoProductivo({
            id: params.versionInicialId || params.id + '-v1',
            numero: 1,
            cantidad: params.cantidad,
            unidad: params.unidad,
            estadoConfirmacion: EstadoConfirmacionHecho.NO_CONFIRMADO,
            creadoEn: params.creadoEn,
        });

        return new HechoProductivo(
            params.id,
            params.empresaId,
            params.origenCosechaProduccionId,
            params.empleadoId,
            [versionInicial],
            [],
            params.creadoEn,
            params.creadoEn,
        );
    }

    public static reconstituir(params: ParametrosReconstituirHecho): HechoProductivo {
        return new HechoProductivo(
            params.id,
            params.empresaId,
            params.origenCosechaProduccionId,
            params.empleadoId,
            params.versiones,
            params.eventos,
            params.creadoEn,
            params.actualizadoEn,
        );
    }

    get id(): string {
        return this._id;
    }

    get empresaId(): string {
        return this._empresaId;
    }

    get origenCosechaProduccionId(): string {
        return this._origenCosechaProduccionId;
    }

    get empleadoId(): string {
        return this._empleadoId;
    }

    get versionVigente(): VersionHechoProductivo {
        return this._versionVigente;
    }

    get versiones(): readonly VersionHechoProductivo[] {
        return [...this._versiones];
    }

    get eventos(): readonly EventoHechoProductivo[] {
        return [...this._eventos];
    }

    get creadoEn(): Date {
        return new Date(this._creadoEn.getTime());
    }

    get actualizadoEn(): Date {
        return new Date(this._actualizadoEn.getTime());
    }

    public confirmar(actorCuentaId: string, fecha: Date): void {
        if (!actorCuentaId) {
            throw new ErrorEstadoHechoInvalidoException('El actor que confirma el hecho productivo es obligatorio.');
        }
        if (this._versionVigente.estadoConfirmacion !== EstadoConfirmacionHecho.NO_CONFIRMADO) {
            throw new ErrorEstadoHechoInvalidoException(
                `No se puede confirmar un hecho que se encuentra en estado "${this._versionVigente.estadoConfirmacion}".`,
            );
        }

        this._versionVigente.marcarConfirmado();
        this._actualizadoEn = fecha;
    }

    public corregir(params: ParametrosCorregirHecho): void {
        if (this._versionVigente.estadoConfirmacion !== EstadoConfirmacionHecho.CONFIRMADO) {
            throw new ErrorEstadoHechoInvalidoException(
                `Solo se pueden corregir hechos en estado CONFIRMADO. Estado actual: "${this._versionVigente.estadoConfirmacion}".`,
            );
        }

        const versionAfectada = this._versionVigente;
        const nuevaVersion = new VersionHechoProductivo({
            id: params.nuevaVersionId,
            numero: versionAfectada.numero + 1,
            cantidad: params.nuevaCantidad,
            unidad: params.nuevaUnidad,
            estadoConfirmacion: EstadoConfirmacionHecho.CONFIRMADO,
            creadoEn: params.fecha,
        });

        const evento = new EventoHechoProductivo({
            id: params.eventoId,
            hechoProductivoId: this._id,
            versionAfectadaId: versionAfectada.id,
            versionSustitutaId: nuevaVersion.id,
            tipo: TipoEventoHecho.CORRECCION,
            actorCuentaId: params.actorCuentaId,
            fecha: params.fecha,
            motivo: params.motivo,
        });

        this._versiones.push(nuevaVersion);
        this._versionVigente = nuevaVersion;
        this._eventos.push(evento);
        this._actualizadoEn = params.fecha;
    }

    public anular(params: ParametrosAnularHecho): void {
        if (this._versionVigente.estadoConfirmacion === EstadoConfirmacionHecho.ANULADO) {
            throw new ErrorEstadoHechoInvalidoException('El hecho productivo ya se encuentra anulado.');
        }

        const versionAfectada = this._versionVigente;
        versionAfectada.marcarAnulado();

        const evento = new EventoHechoProductivo({
            id: params.eventoId,
            hechoProductivoId: this._id,
            versionAfectadaId: versionAfectada.id,
            versionSustitutaId: null,
            tipo: TipoEventoHecho.ANULACION,
            actorCuentaId: params.actorCuentaId,
            fecha: params.fecha,
            motivo: params.motivo,
        });

        this._eventos.push(evento);
        this._actualizadoEn = params.fecha;
    }
}
