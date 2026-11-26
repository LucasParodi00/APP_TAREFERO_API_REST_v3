import { UrgenciaObservacion, EstadoObservacion } from '../enumeraciones';
import { PuntoGeografico } from '../objetos-valor/punto-geografico.vo';
import { EvidenciaObservacion } from '../entidades/evidencia-observacion';
import { DetalleSanitario } from '../entidades/detalle-sanitario';
import { SeguimientoSanitario } from '../entidades/seguimiento-sanitario';
import {
    ErrorUbicacionInconsistente,
    ErrorTransicionInvalida,
    ErrorCorreccionInvalida,
    ErrorEmpresaInconsistente,
    ErrorSolicitudInvalida,
    ErrorImplantacionRequerida,
    ErrorSeguimientoSanitarioInvalido,
    ErrorVersionConflicto,
} from '../errores/errores-observaciones';

export interface SnapshotObservacion {
    nota: string;
    urgencia: UrgenciaObservacion;
    puntoGeografico?: { latitud: number; longitud: number } | null;
    ubicacionDescripcion?: string | null;
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    estado: EstadoObservacion;
    version: number;
}

export interface RegistroHistorialObservacion {
    versionAnterior: number;
    motivoCambio: string;
    modificadoPorCuentaId: string;
    modificadoEn: Date;
    snapshot: SnapshotObservacion;
}

export interface ParametrosRegistrarObservacion {
    id: string;
    empresaId: string;
    tipoObservacionId: string;
    nota: string;
    urgencia: UrgenciaObservacion;
    observadoEn: Date;
    registradoPorCuentaId: string;
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    puntoGeografico?: PuntoGeografico | null;
    ubicacionDescripcion?: string | null;
    periodoFenologicoId?: string | null;
    observadoPorEmpleadoId?: string | null;
    creadoEn?: Date;
}

export interface ParametrosCorregirObservacion {
    motivo: string;
    actualizadoPorCuentaId: string;
    nota?: string;
    urgencia?: UrgenciaObservacion;
    puntoGeografico?: PuntoGeografico | null;
    ubicacionDescripcion?: string | null;
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    actualizadoEn?: Date;
}

export interface PropiedadesObservacion {
    id: string;
    empresaId: string;
    tipoObservacionId: string;
    nota: string;
    urgencia: UrgenciaObservacion;
    observadoEn: Date;
    registradoPorCuentaId: string;
    chacraId: string | null;
    loteId: string | null;
    implantacionId: string | null;
    puntoGeografico: PuntoGeografico | null;
    ubicacionDescripcion: string | null;
    periodoFenologicoId: string | null;
    observadoPorEmpleadoId: string | null;
    estado: EstadoObservacion;
    version: number;
    creadoEn: Date;
    actualizadoEn: Date;
    evidencias: EvidenciaObservacion[];
    historialVersiones: RegistroHistorialObservacion[];
    detalleSanitario?: DetalleSanitario | null;
    seguimientos?: SeguimientoSanitario[];
    motivoResolucion?: string | null;
}

export class Observacion {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _tipoObservacionId: string;
    private _nota: string;
    private _urgencia: UrgenciaObservacion;
    private readonly _observadoEn: Date;
    private readonly _registradoPorCuentaId: string;
    private _chacraId: string | null;
    private _loteId: string | null;
    private _implantacionId: string | null;
    private _puntoGeografico: PuntoGeografico | null;
    private _ubicacionDescripcion: string | null;
    private _periodoFenologicoId: string | null;
    private _observadoPorEmpleadoId: string | null;
    private _estado: EstadoObservacion;
    private _version: number;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;
    private readonly _evidencias: EvidenciaObservacion[];
    private readonly _historialVersiones: RegistroHistorialObservacion[];
    private _detalleSanitario: DetalleSanitario | null;
    private readonly _seguimientos: SeguimientoSanitario[];
    private _motivoResolucion: string | null;

    private constructor(props: PropiedadesObservacion) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._tipoObservacionId = props.tipoObservacionId;
        this._nota = props.nota;
        this._urgencia = props.urgencia;
        this._observadoEn = props.observadoEn;
        this._registradoPorCuentaId = props.registradoPorCuentaId;
        this._chacraId = props.chacraId;
        this._loteId = props.loteId;
        this._implantacionId = props.implantacionId;
        this._puntoGeografico = props.puntoGeografico;
        this._ubicacionDescripcion = props.ubicacionDescripcion;
        this._periodoFenologicoId = props.periodoFenologicoId;
        this._observadoPorEmpleadoId = props.observadoPorEmpleadoId;
        this._estado = props.estado;
        this._version = props.version;
        this._creadoEn = props.creadoEn;
        this._actualizadoEn = props.actualizadoEn;
        this._evidencias = [...props.evidencias];
        this._historialVersiones = [...props.historialVersiones];
        this._detalleSanitario = props.detalleSanitario ?? null;
        this._seguimientos = props.seguimientos ? [...props.seguimientos] : [];
        this._motivoResolucion = props.motivoResolucion ?? null;
    }

    public static registrar(params: ParametrosRegistrarObservacion): Observacion {
        Observacion.validarId(params.id);
        Observacion.validarEmpresaId(params.empresaId);
        Observacion.validarTipoObservacionId(params.tipoObservacionId);
        const notaLimpia = Observacion.validarYNormalizarNota(params.nota);
        Observacion.validarConsistenciaUbicacion(
            params.chacraId,
            params.loteId,
            params.implantacionId,
            params.puntoGeografico,
            params.ubicacionDescripcion,
        );

        const fechaCreacion = params.creadoEn ?? new Date();

        return new Observacion({
            id: params.id,
            empresaId: params.empresaId,
            tipoObservacionId: params.tipoObservacionId,
            nota: notaLimpia,
            urgencia: params.urgencia,
            observadoEn: params.observadoEn,
            registradoPorCuentaId: params.registradoPorCuentaId,
            chacraId: params.chacraId ?? null,
            loteId: params.loteId ?? null,
            implantacionId: params.implantacionId ?? null,
            puntoGeografico: params.puntoGeografico ?? null,
            ubicacionDescripcion: params.ubicacionDescripcion?.trim() || null,
            periodoFenologicoId: params.periodoFenologicoId ?? null,
            observadoPorEmpleadoId: params.observadoPorEmpleadoId ?? null,
            estado: EstadoObservacion.REGISTRADA,
            version: 1,
            creadoEn: fechaCreacion,
            actualizadoEn: fechaCreacion,
            evidencias: [],
            historialVersiones: [],
        });
    }

    public static crearBorrador(params: ParametrosRegistrarObservacion): Observacion {
        const obs = Observacion.registrar(params);
        (obs as unknown as { _estado: EstadoObservacion })._estado = EstadoObservacion.BORRADOR;
        return obs;
    }

    public static reconstituir(props: PropiedadesObservacion): Observacion {
        return new Observacion(props);
    }

    get id(): string {
        return this._id;
    }

    get empresaId(): string {
        return this._empresaId;
    }

    get tipoObservacionId(): string {
        return this._tipoObservacionId;
    }

    get nota(): string {
        return this._nota;
    }

    get urgencia(): UrgenciaObservacion {
        return this._urgencia;
    }

    get observadoEn(): Date {
        return this._observadoEn;
    }

    get registradoPorCuentaId(): string {
        return this._registradoPorCuentaId;
    }

    get chacraId(): string | null {
        return this._chacraId;
    }

    get loteId(): string | null {
        return this._loteId;
    }

    get implantacionId(): string | null {
        return this._implantacionId;
    }

    get puntoGeografico(): PuntoGeografico | null {
        return this._puntoGeografico;
    }

    get ubicacionDescripcion(): string | null {
        return this._ubicacionDescripcion;
    }

    get periodoFenologicoId(): string | null {
        return this._periodoFenologicoId;
    }

    get observadoPorEmpleadoId(): string | null {
        return this._observadoPorEmpleadoId;
    }

    get estado(): EstadoObservacion {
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

    get evidencias(): ReadonlyArray<EvidenciaObservacion> {
        return [...this._evidencias];
    }

    get historialVersiones(): ReadonlyArray<RegistroHistorialObservacion> {
        return [...this._historialVersiones];
    }

    get detalleSanitario(): DetalleSanitario | null {
        return this._detalleSanitario;
    }

    get seguimientos(): ReadonlyArray<SeguimientoSanitario> {
        return [...this._seguimientos];
    }

    get motivoResolucion(): string | null {
        return this._motivoResolucion;
    }

    public incorporarDetalleSanitario(detalle: DetalleSanitario, momento = new Date()): void {
        if (!this._implantacionId) {
            throw new ErrorImplantacionRequerida('Una observación sanitaria debe referenciar una implantación específica.');
        }
        this._detalleSanitario = detalle;
        this._actualizadoEn = momento;
    }

    public agregarSeguimientoSanitario(seguimiento: SeguimientoSanitario, momento = new Date()): void {
        if (!this._detalleSanitario) {
            throw new ErrorSeguimientoSanitarioInvalido(
                'No se puede registrar un seguimiento sanitario sobre una observación sin detalle sanitario.',
            );
        }
        if (seguimiento.observacionId !== this._id) {
            throw new ErrorSeguimientoSanitarioInvalido(
                'El seguimiento sanitario debe referenciar el identificador de esta observación.',
            );
        }
        this._seguimientos.push(seguimiento);
        this._actualizadoEn = momento;
    }

    public adjuntarEvidencia(evidencia: EvidenciaObservacion): void {
        if (evidencia.empresaId !== this._empresaId) {
            throw new ErrorEmpresaInconsistente('La evidencia no pertenece a la misma empresa cliente que la observación.');
        }
        if (evidencia.observacionId !== this._id) {
            throw new ErrorSolicitudInvalida('La evidencia no referencia el identificador de esta observación.');
        }
        this._evidencias.push(evidencia);
        this._actualizadoEn = new Date();
    }

    public marcarEnAtencion(actualizadoEn = new Date()): void {
        if (this._estado === EstadoObservacion.EN_ATENCION) {
            return;
        }
        if (this._estado !== EstadoObservacion.REGISTRADA) {
            throw new ErrorTransicionInvalida(`No se puede pasar a EN_ATENCION desde el estado ${this._estado}.`);
        }
        this._estado = EstadoObservacion.EN_ATENCION;
        this._actualizadoEn = actualizadoEn;
    }

    public resolver(
        paramsOFecha: { motivo: string; actorId: string; actualizadoEn?: Date; versionEsperada?: number } | Date = new Date(),
    ): void {
        const fecha = paramsOFecha instanceof Date ? paramsOFecha : (paramsOFecha.actualizadoEn ?? new Date());
        let motivo: string | undefined;
        let actorId: string | undefined;
        let versionEsperada: number | undefined;

        if (!(paramsOFecha instanceof Date)) {
            motivo = paramsOFecha.motivo;
            actorId = paramsOFecha.actorId;
            versionEsperada = paramsOFecha.versionEsperada;
        }

        if (this._estado !== EstadoObservacion.REGISTRADA && this._estado !== EstadoObservacion.EN_ATENCION) {
            throw new ErrorTransicionInvalida(`No se puede resolver una observación en estado ${this._estado}.`);
        }

        if (versionEsperada !== undefined && versionEsperada !== this._version) {
            throw new ErrorVersionConflicto(`Versión en conflicto. Esperada: ${versionEsperada}, actual: ${this._version}.`);
        }

        if (motivo) {
            const motivoLimpio = Observacion.validarYNormalizarMotivo(motivo);
            this.guardarSnapshot(motivoLimpio, actorId ?? this._registradoPorCuentaId, fecha);
            this._version += 1;
            this._motivoResolucion = motivoLimpio;
        }

        this._estado = EstadoObservacion.RESUELTA;
        this._actualizadoEn = fecha;
    }

    public anular(motivo: string, actorId: string, actualizadoEn = new Date()): void {
        if (this._estado === EstadoObservacion.ANULADA) {
            throw new ErrorTransicionInvalida('La observación ya se encuentra anulada.');
        }
        const motivoLimpio = Observacion.validarYNormalizarMotivo(motivo);

        this.guardarSnapshot(motivoLimpio, actorId, actualizadoEn);
        this._estado = EstadoObservacion.ANULADA;
        this._version += 1;
        this._actualizadoEn = actualizadoEn;
    }

    public corregir(params: ParametrosCorregirObservacion): void {
        if (this._estado === EstadoObservacion.ANULADA || this._estado === EstadoObservacion.RESUELTA) {
            throw new ErrorTransicionInvalida(`No se puede corregir una observación en estado ${this._estado}.`);
        }
        const motivoLimpio = Observacion.validarYNormalizarMotivo(params.motivo);

        const fechaActualizacion = params.actualizadoEn ?? new Date();
        this.guardarSnapshot(motivoLimpio, params.actualizadoPorCuentaId, fechaActualizacion);

        if (params.nota) {
            this._nota = Observacion.validarYNormalizarNota(params.nota);
        }
        if (params.urgencia) {
            this._urgencia = params.urgencia;
        }
        if (params.puntoGeografico !== undefined) {
            this._puntoGeografico = params.puntoGeografico;
        }
        if (params.ubicacionDescripcion !== undefined) {
            this._ubicacionDescripcion = params.ubicacionDescripcion?.trim() || null;
        }
        if (params.chacraId !== undefined) {
            this._chacraId = params.chacraId;
        }
        if (params.loteId !== undefined) {
            this._loteId = params.loteId;
        }
        if (params.implantacionId !== undefined) {
            this._implantacionId = params.implantacionId;
        }

        Observacion.validarConsistenciaUbicacion(
            this._chacraId,
            this._loteId,
            this._implantacionId,
            this._puntoGeografico,
            this._ubicacionDescripcion,
        );

        this._version += 1;
        this._actualizadoEn = fechaActualizacion;
    }

    private guardarSnapshot(motivo: string, actorId: string, fecha: Date): void {
        this._historialVersiones.push({
            versionAnterior: this._version,
            motivoCambio: motivo,
            modificadoPorCuentaId: actorId,
            modificadoEn: fecha,
            snapshot: {
                nota: this._nota,
                urgencia: this._urgencia,
                puntoGeografico: this._puntoGeografico
                    ? { latitud: this._puntoGeografico.latitud, longitud: this._puntoGeografico.longitud }
                    : null,
                ubicacionDescripcion: this._ubicacionDescripcion,
                chacraId: this._chacraId,
                loteId: this._loteId,
                implantacionId: this._implantacionId,
                estado: this._estado,
                version: this._version,
            },
        });
    }

    private static validarId(id: string): void {
        if (!id || typeof id !== 'string' || id.trim().length === 0) {
            throw new ErrorSolicitudInvalida('El identificador de observación es obligatorio.');
        }
    }

    private static validarEmpresaId(empresaId: string): void {
        if (!empresaId || typeof empresaId !== 'string' || empresaId.trim().length === 0) {
            throw new ErrorSolicitudInvalida('El identificador de empresa es obligatorio.');
        }
    }

    private static validarTipoObservacionId(tipoObservacionId: string): void {
        if (!tipoObservacionId || typeof tipoObservacionId !== 'string' || tipoObservacionId.trim().length === 0) {
            throw new ErrorSolicitudInvalida('El identificador de tipo de observación es obligatorio.');
        }
    }

    private static validarYNormalizarNota(nota: string): string {
        if (!nota || typeof nota !== 'string') {
            throw new ErrorSolicitudInvalida('La nota de la observación es obligatoria.');
        }
        const limpia = nota.trim();
        if (limpia.length === 0) {
            throw new ErrorSolicitudInvalida('La nota de la observación no puede estar vacía.');
        }
        if (limpia.length > 2000) {
            throw new ErrorSolicitudInvalida('La nota de la observación no puede superar los 2000 caracteres.');
        }
        return limpia;
    }

    private static validarYNormalizarMotivo(motivo: string): string {
        if (!motivo || typeof motivo !== 'string') {
            throw new ErrorCorreccionInvalida('El motivo de cambio es obligatorio.');
        }
        const limpio = motivo.trim();
        if (limpio.length < 5) {
            throw new ErrorCorreccionInvalida('El motivo de cambio debe contener al menos 5 caracteres.');
        }
        if (limpio.length > 500) {
            throw new ErrorCorreccionInvalida('El motivo de cambio no puede superar los 500 caracteres.');
        }
        return limpio;
    }

    private static validarConsistenciaUbicacion(
        chacraId?: string | null,
        loteId?: string | null,
        implantacionId?: string | null,
        puntoGeografico?: PuntoGeografico | null,
        ubicacionDescripcion?: string | null,
    ): void {
        const tieneTerritorio = Boolean(chacraId || loteId || implantacionId);
        const tienePunto = Boolean(puntoGeografico);
        const tieneDescripcion = Boolean(ubicacionDescripcion && ubicacionDescripcion.trim().length > 0);

        if (!tieneTerritorio && !tienePunto && !tieneDescripcion) {
            throw new ErrorUbicacionInconsistente(
                'Debe informarse al menos una referencia territorial, un punto geográfico o una descripción textual de la ubicación.',
            );
        }
    }
}
