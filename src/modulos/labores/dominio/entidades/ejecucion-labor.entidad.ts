import { v7 as uuidv7 } from 'uuid';
import { EstadoEjecucionLabor } from '../enumeraciones/estado-ejecucion-labor.enum';
import { EstadoVersionEjecucion } from '../enumeraciones/estado-version-ejecucion.enum';
import { TipoEventoEjecucion } from '../enumeraciones/tipo-evento-ejecucion.enum';
import { VersionEjecucion } from './version-ejecucion.entidad';
import { EventoEjecucion } from './evento-ejecucion.entidad';
import { EvidenciaLabor } from './evidencia-labor.entidad';
import { ParticipacionLabor } from './participacion-labor.entidad';
import { ConsumoLabor } from './consumo-labor.entidad';
import { MotivoCancelacion } from '../objetos-valor/motivo-cancelacion.vo';
import { MotivoCorreccion } from '../objetos-valor/motivo-correccion.vo';
import { MotivoAnulacion } from '../objetos-valor/motivo-anulacion.vo';
import {
    ErrorTenantInvalido,
    ErrorContextoInvalido,
    ErrorTransicionEjecucionInvalida,
    ErrorCancelacionInvalida,
    ErrorConfirmacionInvalida,
    ErrorCorreccionInvalida,
    ErrorAnulacionInvalida,
    ErrorVersionInvalida,
    ErrorVersionNoEncontrada,
} from '../errores/errores-labores';

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PropsCrearEjecucionLabor {
    id?: string;
    empresaId: string;
    campaniaId: string;
    tipoLaborId: string;
    ordenLaborId?: string | null;
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    cicloId?: string | null;
    ubicacionOperativa?: string | null;
    inicioReal: Date;
    superficieReal?: number | null;
    unidadSuperficieId?: string | null;
    cantidadReal?: number | null;
    unidadCantidadId?: string | null;
    notas?: string | null;
    cosechaId?: string | null;
    creadaPorCuentaId: string;
    participaciones?: ParticipacionLabor[];
    consumos?: ConsumoLabor[];
    evidencias?: EvidenciaLabor[];
}

export interface PropsReconstituirEjecucionLabor {
    id: string;
    empresaId: string;
    campaniaId: string;
    tipoLaborId: string;
    ordenLaborId: string | null;
    estado: EstadoEjecucionLabor;
    versionActualNumero: number;
    versiones: VersionEjecucion[];
    eventos: EventoEjecucion[];
    evidencias: EvidenciaLabor[];
    creadaPorCuentaId: string;
    motivoCancelacion: MotivoCancelacion | null;
    motivoAnulacion?: MotivoAnulacion | null;
    version: number;
    creadoEn: Date;
    actualizadoEn: Date;
}

export class EjecucionLabor {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _campaniaId: string;
    private readonly _tipoLaborId: string;
    private readonly _ordenLaborId: string | null;
    private _estado: EstadoEjecucionLabor;
    private _versionActualNumero: number;
    private _versiones: VersionEjecucion[];
    private _eventos: EventoEjecucion[];
    private _evidencias: EvidenciaLabor[];
    private readonly _creadaPorCuentaId: string;
    private _motivoCancelacion: MotivoCancelacion | null;
    private _motivoAnulacion: MotivoAnulacion | null;
    private _version: number;
    private readonly _creadoEn: Date;
    private _actualizadoEn: Date;

    private constructor(props: PropsReconstituirEjecucionLabor) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._campaniaId = props.campaniaId;
        this._tipoLaborId = props.tipoLaborId;
        this._ordenLaborId = props.ordenLaborId;
        this._estado = props.estado;
        this._versionActualNumero = props.versionActualNumero;
        this._versiones = props.versiones;
        this._eventos = props.eventos;
        this._evidencias = props.evidencias;
        this._creadaPorCuentaId = props.creadaPorCuentaId;
        this._motivoCancelacion = props.motivoCancelacion;
        this._motivoAnulacion = props.motivoAnulacion ?? null;
        this._version = props.version;
        this._creadoEn = props.creadoEn;
        this._actualizadoEn = props.actualizadoEn;
    }

    static crear(props: PropsCrearEjecucionLabor): EjecucionLabor {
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

        if (!props.inicioReal || isNaN(props.inicioReal.getTime())) {
            throw new ErrorContextoInvalido('La fecha de inicio real es obligatoria.');
        }

        const id = props.id ?? uuidv7();
        const ahora = new Date();

        // Inicializar versión 1 (VersionEjecucion)
        const version1 = VersionEjecucion.crearInicial({
            empresaId: props.empresaId,
            ejecucionLaborId: id,
            chacraId: props.chacraId,
            loteId: props.loteId,
            implantacionId: props.implantacionId,
            cicloId: props.cicloId,
            ubicacionOperativa: props.ubicacionOperativa,
            inicioReal: props.inicioReal,
            superficieReal: props.superficieReal,
            unidadSuperficieId: props.unidadSuperficieId,
            cantidadReal: props.cantidadReal,
            unidadCantidadId: props.unidadCantidadId,
            notas: props.notas,
            cosechaId: props.cosechaId,
            participaciones: props.participaciones,
            consumos: props.consumos,
        });

        // Eventos CREADA e INICIADA
        const eventoCreada = EventoEjecucion.crear({
            empresaId: props.empresaId,
            ejecucionLaborId: id,
            tipoEvento: TipoEventoEjecucion.CREADA,
            cuentaId: props.creadaPorCuentaId,
        });

        const eventoIniciada = EventoEjecucion.crear({
            empresaId: props.empresaId,
            ejecucionLaborId: id,
            tipoEvento: TipoEventoEjecucion.INICIADA,
            cuentaId: props.creadaPorCuentaId,
        });

        const evidencias = (props.evidencias ?? []).map((ev) => {
            ev.setEjecucionLaborId(id);
            return ev;
        });

        return new EjecucionLabor({
            id,
            empresaId: props.empresaId.trim().toLowerCase(),
            campaniaId: props.campaniaId.trim().toLowerCase(),
            tipoLaborId: props.tipoLaborId.trim().toLowerCase(),
            ordenLaborId: props.ordenLaborId ? props.ordenLaborId.trim().toLowerCase() : null,
            estado: EstadoEjecucionLabor.EN_CURSO,
            versionActualNumero: 1,
            versiones: [version1],
            eventos: [eventoCreada, eventoIniciada],
            evidencias,
            creadaPorCuentaId: props.creadaPorCuentaId.trim().toLowerCase(),
            motivoCancelacion: null,
            version: 1,
            creadoEn: ahora,
            actualizadoEn: ahora,
        });
    }

    static reconstituir(props: PropsReconstituirEjecucionLabor): EjecucionLabor {
        return new EjecucionLabor(props);
    }

    pausar(cuentaId: string, motivo?: string | null): void {
        if (this._estado !== EstadoEjecucionLabor.EN_CURSO) {
            throw new ErrorTransicionEjecucionInvalida(
                `Solo se puede pausar una ejecución en estado EN_CURSO. Estado actual: ${this._estado}.`,
            );
        }

        this._estado = EstadoEjecucionLabor.PAUSADA;
        this._eventos.push(
            EventoEjecucion.crear({
                empresaId: this._empresaId,
                ejecucionLaborId: this._id,
                tipoEvento: TipoEventoEjecucion.PAUSADA,
                cuentaId,
                motivo,
            }),
        );
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    reanudar(cuentaId: string): void {
        if (this._estado !== EstadoEjecucionLabor.PAUSADA) {
            throw new ErrorTransicionEjecucionInvalida(
                `Solo se puede reanudar una ejecución en estado PAUSADA. Estado actual: ${this._estado}.`,
            );
        }

        this._estado = EstadoEjecucionLabor.EN_CURSO;
        this._eventos.push(
            EventoEjecucion.crear({
                empresaId: this._empresaId,
                ejecucionLaborId: this._id,
                tipoEvento: TipoEventoEjecucion.REANUDADA,
                cuentaId,
            }),
        );
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    finalizar(cuentaId: string, finReal: Date): void {
        if (this._estado !== EstadoEjecucionLabor.EN_CURSO && this._estado !== EstadoEjecucionLabor.PAUSADA) {
            throw new ErrorTransicionEjecucionInvalida(
                `Solo se puede finalizar una ejecución en estado EN_CURSO o PAUSADA. Estado actual: ${this._estado}.`,
            );
        }

        this._estado = EstadoEjecucionLabor.FINALIZADA;
        this.versionActual.actualizarDatosOperativos({ finReal });
        this._eventos.push(
            EventoEjecucion.crear({
                empresaId: this._empresaId,
                ejecucionLaborId: this._id,
                tipoEvento: TipoEventoEjecucion.FINALIZADA,
                cuentaId,
            }),
        );
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    cancelar(cuentaId: string, motivo: MotivoCancelacion): void {
        if (this._estado !== EstadoEjecucionLabor.EN_CURSO && this._estado !== EstadoEjecucionLabor.PAUSADA) {
            throw new ErrorTransicionEjecucionInvalida(
                `Solo se puede cancelar una ejecución en estado EN_CURSO o PAUSADA. Estado actual: ${this._estado}.`,
            );
        }

        if (!motivo || !motivo.valor || !motivo.valor.trim()) {
            throw new ErrorCancelacionInvalida('El motivo de cancelación de la ejecución es obligatorio.');
        }

        this._estado = EstadoEjecucionLabor.CANCELADA;
        this._motivoCancelacion = motivo;
        this._eventos.push(
            EventoEjecucion.crear({
                empresaId: this._empresaId,
                ejecucionLaborId: this._id,
                tipoEvento: TipoEventoEjecucion.CANCELADA,
                cuentaId,
                motivo: motivo.valor,
            }),
        );
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    confirmar(cuentaId: string): void {
        if (this._estado === EstadoEjecucionLabor.CONFIRMADA) {
            throw new ErrorConfirmacionInvalida('La ejecución ya se encuentra CONFIRMADA.');
        }

        if (this._estado !== EstadoEjecucionLabor.FINALIZADA && this._estado !== EstadoEjecucionLabor.CANCELADA) {
            throw new ErrorConfirmacionInvalida(
                `Solo se puede confirmar una ejecución en estado FINALIZADA o CANCELADA con hechos parciales. Estado actual: ${this._estado}.`,
            );
        }

        this._estado = EstadoEjecucionLabor.CONFIRMADA;
        this.versionActual.confirmar(cuentaId);
        this._eventos.push(
            EventoEjecucion.crear({
                empresaId: this._empresaId,
                ejecucionLaborId: this._id,
                tipoEvento: TipoEventoEjecucion.CONFIRMADA,
                cuentaId,
            }),
        );
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    prepararCorreccion(cuentaId: string, motivo: MotivoCorreccion): VersionEjecucion {
        if (this._estado !== EstadoEjecucionLabor.CONFIRMADA) {
            throw new ErrorCorreccionInvalida(
                `Solo se pueden corregir ejecuciones en estado CONFIRMADA. Estado actual: ${this._estado}.`,
            );
        }

        const versionEnPrep = this._versiones.find((v) => v.estadoVersion === EstadoVersionEjecucion.EN_PREPARACION);
        if (versionEnPrep) {
            throw new ErrorVersionInvalida('Ya existe una versión de corrección en preparación pendiente de confirmar.');
        }

        const versionVigente = this.versionActual;
        const siguienteNumero = Math.max(...this._versiones.map((v) => v.numero)) + 1;

        const nuevaVersion = VersionEjecucion.crearCorreccion({
            empresaId: this._empresaId,
            ejecucionLaborId: this._id,
            numero: siguienteNumero,
            versionAnteriorId: versionVigente.id,
            motivoCambio: motivo.valor,
            versionPrevia: versionVigente,
        });

        this._versiones.push(nuevaVersion);
        this._version += 1;
        this._actualizadoEn = new Date();
        return nuevaVersion;
    }

    confirmarCorreccion(cuentaId: string): void {
        if (this._estado !== EstadoEjecucionLabor.CONFIRMADA) {
            throw new ErrorCorreccionInvalida(
                `Solo se pueden confirmar correcciones en ejecuciones en estado CONFIRMADA. Estado actual: ${this._estado}.`,
            );
        }

        const versionEnPrep = this._versiones.find((v) => v.estadoVersion === EstadoVersionEjecucion.EN_PREPARACION);
        if (!versionEnPrep) {
            throw new ErrorVersionNoEncontrada('No existe ninguna versión de corrección en preparación para confirmar.');
        }

        const versionPrevia = this._versiones.find((v) => v.id === versionEnPrep.versionAnteriorId);
        if (versionPrevia) {
            versionPrevia.sustituir();
        }

        versionEnPrep.confirmar(cuentaId);
        this._versionActualNumero = versionEnPrep.numero;

        this._eventos.push(
            EventoEjecucion.crear({
                empresaId: this._empresaId,
                ejecucionLaborId: this._id,
                tipoEvento: TipoEventoEjecucion.CORREGIDA,
                cuentaId,
                motivo: versionEnPrep.motivoCambio,
            }),
        );
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    anular(cuentaId: string, motivo: MotivoAnulacion): void {
        if (this._estado !== EstadoEjecucionLabor.CONFIRMADA) {
            throw new ErrorAnulacionInvalida(
                `Solo se puede anular una ejecución que se encuentre en estado CONFIRMADA. Estado actual: ${this._estado}.`,
            );
        }

        this._estado = EstadoEjecucionLabor.ANULADA;
        this.versionActual.anular();
        this._motivoAnulacion = motivo;

        this._eventos.push(
            EventoEjecucion.crear({
                empresaId: this._empresaId,
                ejecucionLaborId: this._id,
                tipoEvento: TipoEventoEjecucion.ANULADA,
                cuentaId,
                motivo: motivo.valor,
            }),
        );
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    obtenerVersion(numero: number): VersionEjecucion | null {
        return this._versiones.find((v) => v.numero === numero) ?? null;
    }

    get versionEnPreparacion(): VersionEjecucion | null {
        return this._versiones.find((v) => v.estadoVersion === EstadoVersionEjecucion.EN_PREPARACION) ?? null;
    }

    get motivoAnulacion(): MotivoAnulacion | null {
        return this._motivoAnulacion;
    }

    agregarParticipaciones(participaciones: ParticipacionLabor[]): void {
        if (this._estado === EstadoEjecucionLabor.CANCELADA) {
            throw new ErrorTransicionEjecucionInvalida('No se pueden agregar participaciones a una ejecución cancelada.');
        }
        this.versionActual.agregarParticipaciones(participaciones);
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    agregarConsumos(consumos: ConsumoLabor[]): void {
        if (this._estado === EstadoEjecucionLabor.CANCELADA) {
            throw new ErrorTransicionEjecucionInvalida('No se pueden declarar consumos en una ejecución cancelada.');
        }
        this.versionActual.agregarConsumos(consumos);
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    agregarEvidencias(evidencias: EvidenciaLabor[]): void {
        for (const ev of evidencias) {
            ev.setEjecucionLaborId(this._id);
            this._evidencias.push(ev);
        }
        this._version += 1;
        this._actualizadoEn = new Date();
    }

    get versionActual(): VersionEjecucion {
        const actual = this._versiones.find((v) => v.numero === this._versionActualNumero);
        if (!actual) {
            return this._versiones[0];
        }
        return actual;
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
    get ordenLaborId(): string | null {
        return this._ordenLaborId;
    }
    get estado(): EstadoEjecucionLabor {
        return this._estado;
    }
    get versionActualNumero(): number {
        return this._versionActualNumero;
    }
    get versiones(): VersionEjecucion[] {
        return [...this._versiones];
    }
    get eventos(): EventoEjecucion[] {
        return [...this._eventos];
    }
    get evidencias(): EvidenciaLabor[] {
        return [...this._evidencias];
    }
    get creadaPorCuentaId(): string {
        return this._creadaPorCuentaId;
    }
    get motivoCancelacion(): MotivoCancelacion | null {
        return this._motivoCancelacion;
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
