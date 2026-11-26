import { v7 as uuidv7 } from 'uuid';
import { EstadoOrdenLabor } from '../enumeraciones/estado-orden-labor.enum';
import { PrioridadOrdenLabor } from '../enumeraciones/prioridad-orden-labor.enum';
import { AlcanceCuantificado } from '../objetos-valor/alcance-cuantificado.vo';
import { MotivoCancelacion } from '../objetos-valor/motivo-cancelacion.vo';
import { AsignacionOrden } from './asignacion-orden.entidad';
import { EvidenciaLabor } from './evidencia-labor.entidad';
import {
    ErrorTenantInvalido,
    ErrorContextoInvalido,
    ErrorTransicionOrdenInvalida,
    ErrorCancelacionInvalida,
} from '../errores/errores-labores';

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PropsCrearOrdenLabor {
    id?: string;
    empresaId: string;
    campaniaId: string;
    tipoLaborId: string;
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    cicloId?: string | null;
    ubicacionOperativa?: string | null;
    inicioPrevisto: Date;
    finPrevisto?: Date | null;
    alcanceCuantificado?: AlcanceCuantificado | null;
    notas?: string | null;
    observacionOrigenId?: string | null;
    prioridad?: PrioridadOrdenLabor | null;
    motivoAjustePrioridad?: string | null;
    creadaPorCuentaId: string;
    asignaciones?: AsignacionOrden[];
    evidencias?: EvidenciaLabor[];
}

export interface PropsModificarOrdenLabor {
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    cicloId?: string | null;
    ubicacionOperativa?: string | null;
    inicioPrevisto?: Date;
    finPrevisto?: Date | null;
    alcanceCuantificado?: AlcanceCuantificado | null;
    notas?: string | null;
    prioridad?: PrioridadOrdenLabor | null;
    motivoAjustePrioridad?: string | null;
    asignaciones?: AsignacionOrden[];
    evidencias?: EvidenciaLabor[];
}

export interface PropsReconstituirOrdenLabor {
    id: string;
    empresaId: string;
    campaniaId: string;
    tipoLaborId: string;
    chacraId: string | null;
    loteId: string | null;
    implantacionId: string | null;
    cicloId: string | null;
    ubicacionOperativa: string | null;
    inicioPrevisto: Date;
    finPrevisto: Date | null;
    alcanceCuantificado: AlcanceCuantificado | null;
    notas: string | null;
    observacionOrigenId: string | null;
    prioridad: PrioridadOrdenLabor | null;
    motivoAjustePrioridad: string | null;
    estado: EstadoOrdenLabor;
    motivoCancelacion: MotivoCancelacion | null;
    creadaPorCuentaId: string;
    asignaciones: AsignacionOrden[];
    evidencias: EvidenciaLabor[];
    version: number;
    creadoEn: Date;
    actualizadoEn: Date;
}

export class OrdenLabor {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _campaniaId: string;
    private readonly _tipoLaborId: string;
    private _chacraId: string | null;
    private _loteId: string | null;
    private _implantacionId: string | null;
    private _cicloId: string | null;
    private _ubicacionOperativa: string | null;
    private _inicioPrevisto: Date;
    private _finPrevisto: Date | null;
    private _alcanceCuantificado: AlcanceCuantificado | null;
    private _notas: string | null;
    private readonly _observacionOrigenId: string | null;
    private _prioridad: PrioridadOrdenLabor | null;
    private _motivoAjustePrioridad: string | null;
    private _estado: EstadoOrdenLabor;
    private _motivoCancelacion: MotivoCancelacion | null;
    private readonly _creadaPorCuentaId: string;
    private _asignaciones: AsignacionOrden[];
    private _evidencias: EvidenciaLabor[];
    private _version: number;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;

    private constructor(props: PropsReconstituirOrdenLabor) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._campaniaId = props.campaniaId;
        this._tipoLaborId = props.tipoLaborId;
        this._chacraId = props.chacraId;
        this._loteId = props.loteId;
        this._implantacionId = props.implantacionId;
        this._cicloId = props.cicloId;
        this._ubicacionOperativa = props.ubicacionOperativa;
        this._inicioPrevisto = props.inicioPrevisto;
        this._finPrevisto = props.finPrevisto;
        this._alcanceCuantificado = props.alcanceCuantificado;
        this._notas = props.notas;
        this._observacionOrigenId = props.observacionOrigenId;
        this._prioridad = props.prioridad;
        this._motivoAjustePrioridad = props.motivoAjustePrioridad;
        this._estado = props.estado;
        this._motivoCancelacion = props.motivoCancelacion;
        this._creadaPorCuentaId = props.creadaPorCuentaId;
        this._asignaciones = props.asignaciones;
        this._evidencias = props.evidencias;
        this._version = props.version;
        this._creadoEn = props.creadoEn;
        this._actualizadoEn = props.actualizadoEn;
    }

    static crear(props: PropsCrearOrdenLabor): OrdenLabor {
        if (!props.empresaId || typeof props.empresaId !== 'string' || !FORMATO_UUID.test(props.empresaId.trim())) {
            throw new ErrorTenantInvalido('La Empresa informada no es un identificador UUID válido.');
        }

        if (!props.campaniaId || typeof props.campaniaId !== 'string' || !FORMATO_UUID.test(props.campaniaId.trim())) {
            throw new ErrorContextoInvalido('La Campaña informada no es un identificador UUID válido.');
        }

        if (!props.tipoLaborId || typeof props.tipoLaborId !== 'string' || !FORMATO_UUID.test(props.tipoLaborId.trim())) {
            throw new ErrorContextoInvalido('El Tipo de Labor informado no es un identificador UUID válido.');
        }

        if (
            !props.creadaPorCuentaId ||
            typeof props.creadaPorCuentaId !== 'string' ||
            !FORMATO_UUID.test(props.creadaPorCuentaId.trim())
        ) {
            throw new ErrorContextoInvalido('La Cuenta creadora informada no es un identificador UUID válido.');
        }

        if (!props.inicioPrevisto || isNaN(props.inicioPrevisto.getTime())) {
            throw new ErrorContextoInvalido('La fecha de inicio previsto es obligatoria y debe ser una fecha válida.');
        }

        if (props.finPrevisto) {
            if (isNaN(props.finPrevisto.getTime())) {
                throw new ErrorContextoInvalido('La fecha de fin previsto debe ser una fecha válida.');
            }
            if (props.finPrevisto.getTime() < props.inicioPrevisto.getTime()) {
                throw new ErrorContextoInvalido('La fecha de fin previsto no puede ser anterior a la de inicio previsto.');
            }
        }

        const id = props.id ?? uuidv7();
        const ahora = new Date();

        const asignaciones = (props.asignaciones ?? []).map((asig) => {
            asig.setOrdenLaborId(id);
            return asig;
        });

        const evidencias = (props.evidencias ?? []).map((ev) => {
            ev.setOrdenLaborId(id);
            return ev;
        });

        return new OrdenLabor({
            id,
            empresaId: props.empresaId.trim().toLowerCase(),
            campaniaId: props.campaniaId.trim().toLowerCase(),
            tipoLaborId: props.tipoLaborId.trim().toLowerCase(),
            chacraId: props.chacraId ? props.chacraId.trim().toLowerCase() : null,
            loteId: props.loteId ? props.loteId.trim().toLowerCase() : null,
            implantacionId: props.implantacionId ? props.implantacionId.trim().toLowerCase() : null,
            cicloId: props.cicloId ? props.cicloId.trim().toLowerCase() : null,
            ubicacionOperativa: props.ubicacionOperativa ? props.ubicacionOperativa.trim() : null,
            inicioPrevisto: props.inicioPrevisto,
            finPrevisto: props.finPrevisto ?? null,
            alcanceCuantificado: props.alcanceCuantificado ?? null,
            notas: props.notas ? props.notas.trim() : null,
            observacionOrigenId: props.observacionOrigenId ? props.observacionOrigenId.trim().toLowerCase() : null,
            prioridad: props.prioridad ?? null,
            motivoAjustePrioridad: props.motivoAjustePrioridad ? props.motivoAjustePrioridad.trim() : null,
            estado: EstadoOrdenLabor.BORRADOR,
            motivoCancelacion: null,
            creadaPorCuentaId: props.creadaPorCuentaId.trim().toLowerCase(),
            asignaciones,
            evidencias,
            version: 1,
            creadoEn: ahora,
            actualizadoEn: ahora,
        });
    }

    static reconstituir(props: PropsReconstituirOrdenLabor): OrdenLabor {
        return new OrdenLabor(props);
    }

    planificar(): void {
        if (this._estado !== EstadoOrdenLabor.BORRADOR) {
            throw new ErrorTransicionOrdenInvalida(
                `Solo se puede planificar una Orden en estado BORRADOR. Estado actual: ${this._estado}.`,
            );
        }
        this._estado = EstadoOrdenLabor.PLANIFICADA;
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    iniciarEjecucion(): void {
        if (this._estado !== EstadoOrdenLabor.PLANIFICADA) {
            throw new ErrorTransicionOrdenInvalida(
                `Solo se puede iniciar la ejecución de una Orden PLANIFICADA. Estado actual: ${this._estado}.`,
            );
        }
        this._estado = EstadoOrdenLabor.EN_EJECUCION;
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    completar(): void {
        if (this._estado !== EstadoOrdenLabor.PLANIFICADA && this._estado !== EstadoOrdenLabor.EN_EJECUCION) {
            throw new ErrorTransicionOrdenInvalida(
                `Solo se puede completar una Orden PLANIFICADA o EN_EJECUCION. Estado actual: ${this._estado}.`,
            );
        }
        this._estado = EstadoOrdenLabor.COMPLETADA;
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    cancelar(motivo: MotivoCancelacion): void {
        if (
            this._estado !== EstadoOrdenLabor.BORRADOR &&
            this._estado !== EstadoOrdenLabor.PLANIFICADA &&
            this._estado !== EstadoOrdenLabor.EN_EJECUCION
        ) {
            throw new ErrorTransicionOrdenInvalida(`No se puede cancelar una Orden en estado ${this._estado}.`);
        }
        if (!motivo || !motivo.valor || motivo.valor.trim().length === 0) {
            throw new ErrorCancelacionInvalida('El motivo de cancelación es obligatorio.');
        }

        this._estado = EstadoOrdenLabor.CANCELADA;
        this._motivoCancelacion = motivo;
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    modificar(props: PropsModificarOrdenLabor): void {
        if (this._estado !== EstadoOrdenLabor.BORRADOR && this._estado !== EstadoOrdenLabor.PLANIFICADA) {
            throw new ErrorTransicionOrdenInvalida(
                `Solo se pueden modificar Órdenes en estado BORRADOR o PLANIFICADA. Estado actual: ${this._estado}.`,
            );
        }

        const inicio = props.inicioPrevisto ?? this._inicioPrevisto;
        const fin = props.finPrevisto !== undefined ? props.finPrevisto : this._finPrevisto;

        if (fin && fin.getTime() < inicio.getTime()) {
            throw new ErrorContextoInvalido('La fecha de fin previsto no puede ser anterior a la de inicio previsto.');
        }

        this._inicioPrevisto = inicio;
        this._finPrevisto = fin;

        if (props.chacraId !== undefined) this._chacraId = props.chacraId ? props.chacraId.trim().toLowerCase() : null;
        if (props.loteId !== undefined) this._loteId = props.loteId ? props.loteId.trim().toLowerCase() : null;
        if (props.implantacionId !== undefined)
            this._implantacionId = props.implantacionId ? props.implantacionId.trim().toLowerCase() : null;
        if (props.cicloId !== undefined) this._cicloId = props.cicloId ? props.cicloId.trim().toLowerCase() : null;
        if (props.ubicacionOperativa !== undefined)
            this._ubicacionOperativa = props.ubicacionOperativa ? props.ubicacionOperativa.trim() : null;
        if (props.alcanceCuantificado !== undefined) this._alcanceCuantificado = props.alcanceCuantificado;
        if (props.notas !== undefined) this._notas = props.notas ? props.notas.trim() : null;
        if (props.prioridad !== undefined) this._prioridad = props.prioridad;
        if (props.motivoAjustePrioridad !== undefined)
            this._motivoAjustePrioridad = props.motivoAjustePrioridad ? props.motivoAjustePrioridad.trim() : null;

        if (props.asignaciones !== undefined) {
            this._asignaciones = props.asignaciones.map((asig) => {
                asig.setOrdenLaborId(this._id);
                return asig;
            });
        }

        if (props.evidencias !== undefined) {
            this._evidencias = props.evidencias.map((ev) => {
                ev.setOrdenLaborId(this._id);
                return ev;
            });
        }

        this._version += 1;
        this._actualizadoEn = new Date();
    }

    // Getters
    get id(): string {
        return this._id;
    }
    get empresaId(): string {
        return this._empresaId;
    }
    get campaniaId(): string {
        return this._campaniaId;
    }
    get tipoLaborId(): string {
        return this._tipoLaborId;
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
    get cicloId(): string | null {
        return this._cicloId;
    }
    get ubicacionOperativa(): string | null {
        return this._ubicacionOperativa;
    }
    get inicioPrevisto(): Date {
        return this._inicioPrevisto;
    }
    get finPrevisto(): Date | null {
        return this._finPrevisto;
    }
    get alcanceCuantificado(): AlcanceCuantificado | null {
        return this._alcanceCuantificado;
    }
    get notas(): string | null {
        return this._notas;
    }
    get observacionOrigenId(): string | null {
        return this._observacionOrigenId;
    }
    get prioridad(): PrioridadOrdenLabor | null {
        return this._prioridad;
    }
    get motivoAjustePrioridad(): string | null {
        return this._motivoAjustePrioridad;
    }
    get estado(): EstadoOrdenLabor {
        return this._estado;
    }
    get motivoCancelacion(): MotivoCancelacion | null {
        return this._motivoCancelacion;
    }
    get creadaPorCuentaId(): string {
        return this._creadaPorCuentaId;
    }
    get asignaciones(): AsignacionOrden[] {
        return [...this._asignaciones];
    }
    get evidencias(): EvidenciaLabor[] {
        return [...this._evidencias];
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
