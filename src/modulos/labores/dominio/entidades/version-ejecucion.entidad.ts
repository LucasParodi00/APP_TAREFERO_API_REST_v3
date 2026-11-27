import { v7 as uuidv7 } from 'uuid';
import { EstadoVersionEjecucion } from '../enumeraciones/estado-version-ejecucion.enum';
import { ParticipacionLabor } from './participacion-labor.entidad';
import { IntervaloParticipacion } from './intervalo-participacion.entidad';
import { IntervaloTiempo } from '../objetos-valor/intervalo-tiempo.vo';
import { ConsumoLabor } from './consumo-labor.entidad';
import { MotivoCorreccion } from '../objetos-valor/motivo-correccion.vo';
import {
    ErrorTenantInvalido,
    ErrorContextoInvalido,
    ErrorVersionInvalida,
    ErrorHechoConfirmadoInmutable,
} from '../errores/errores-labores';

const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PropsCrearVersionEjecucionInicial {
    id?: string;
    empresaId: string;
    ejecucionLaborId?: string | null;
    chacraId?: string | null;
    loteId?: string | null;
    implantacionId?: string | null;
    cicloId?: string | null;
    ubicacionOperativa?: string | null;
    inicioReal: Date;
    finReal?: Date | null;
    superficieReal?: number | null;
    unidadSuperficieId?: string | null;
    cantidadReal?: number | null;
    unidadCantidadId?: string | null;
    notas?: string | null;
    cosechaId?: string | null;
    participaciones?: ParticipacionLabor[];
    consumos?: ConsumoLabor[];
}

export interface PropsReconstituirVersionEjecucion {
    id: string;
    empresaId: string;
    ejecucionLaborId: string | null;
    numero: number;
    versionAnteriorId: string | null;
    estadoVersion: EstadoVersionEjecucion;
    chacraId: string | null;
    loteId: string | null;
    implantacionId: string | null;
    cicloId: string | null;
    ubicacionOperativa: string | null;
    inicioReal: Date;
    finReal: Date | null;
    superficieReal: number | null;
    unidadSuperficieId: string | null;
    cantidadReal: number | null;
    unidadCantidadId: string | null;
    notas: string | null;
    cosechaId: string | null;
    motivoCambio: string | null;
    confirmadaEn: Date | null;
    confirmadaPorCuentaId: string | null;
    participaciones: ParticipacionLabor[];
    consumos: ConsumoLabor[];
    creadoEn: Date;
}

export class VersionEjecucion {
    private readonly _id: string;
    private readonly _empresaId: string;
    private _ejecucionLaborId: string | null;
    private readonly _numero: number;
    private readonly _versionAnteriorId: string | null;
    private _estadoVersion: EstadoVersionEjecucion;
    private _chacraId: string | null;
    private _loteId: string | null;
    private _implantacionId: string | null;
    private _cicloId: string | null;
    private _ubicacionOperativa: string | null;
    private _inicioReal: Date;
    private _finReal: Date | null;
    private _superficieReal: number | null;
    private _unidadSuperficieId: string | null;
    private _cantidadReal: number | null;
    private _unidadCantidadId: string | null;
    private _notas: string | null;
    private _cosechaId: string | null;
    private _motivoCambio: string | null;
    private _confirmadaEn: Date | null;
    private _confirmadaPorCuentaId: string | null;
    private _participaciones: ParticipacionLabor[];
    private _consumos: ConsumoLabor[];
    private readonly _creadoEn: Date;

    private constructor(props: PropsReconstituirVersionEjecucion) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._ejecucionLaborId = props.ejecucionLaborId;
        this._numero = props.numero;
        this._versionAnteriorId = props.versionAnteriorId;
        this._estadoVersion = props.estadoVersion;
        this._chacraId = props.chacraId;
        this._loteId = props.loteId;
        this._implantacionId = props.implantacionId;
        this._cicloId = props.cicloId;
        this._ubicacionOperativa = props.ubicacionOperativa;
        this._inicioReal = props.inicioReal;
        this._finReal = props.finReal;
        this._superficieReal = props.superficieReal;
        this._unidadSuperficieId = props.unidadSuperficieId;
        this._cantidadReal = props.cantidadReal;
        this._unidadCantidadId = props.unidadCantidadId;
        this._notas = props.notas;
        this._cosechaId = props.cosechaId;
        this._motivoCambio = props.motivoCambio;
        this._confirmadaEn = props.confirmadaEn;
        this._confirmadaPorCuentaId = props.confirmadaPorCuentaId;
        this._participaciones = props.participaciones;
        this._consumos = props.consumos;
        this._creadoEn = props.creadoEn;
    }

    static crearInicial(props: PropsCrearVersionEjecucionInicial): VersionEjecucion {
        if (!props.empresaId || typeof props.empresaId !== 'string' || !FORMATO_UUID.test(props.empresaId.trim())) {
            throw new ErrorTenantInvalido('La Empresa informada no es un identificador UUID válido.');
        }

        if (!props.inicioReal || isNaN(props.inicioReal.getTime())) {
            throw new ErrorContextoInvalido('La fecha de inicio real es obligatoria.');
        }

        const id = props.id ?? uuidv7();

        const participaciones = (props.participaciones ?? []).map((p) => {
            p.setVersionEjecucionId(id);
            return p;
        });

        const consumos = (props.consumos ?? []).map((c) => {
            c.setVersionEjecucionId(id);
            return c;
        });

        return new VersionEjecucion({
            id,
            empresaId: props.empresaId.trim().toLowerCase(),
            ejecucionLaborId: props.ejecucionLaborId ? props.ejecucionLaborId.trim().toLowerCase() : null,
            numero: 1,
            versionAnteriorId: null,
            estadoVersion: EstadoVersionEjecucion.EN_PREPARACION,
            chacraId: props.chacraId ? props.chacraId.trim().toLowerCase() : null,
            loteId: props.loteId ? props.loteId.trim().toLowerCase() : null,
            implantacionId: props.implantacionId ? props.implantacionId.trim().toLowerCase() : null,
            cicloId: props.cicloId ? props.cicloId.trim().toLowerCase() : null,
            ubicacionOperativa: props.ubicacionOperativa ? props.ubicacionOperativa.trim() : null,
            inicioReal: props.inicioReal,
            finReal: props.finReal ?? null,
            superficieReal:
                props.superficieReal !== undefined && props.superficieReal !== null ? Number(props.superficieReal) : null,
            unidadSuperficieId: props.unidadSuperficieId ? props.unidadSuperficieId.trim().toLowerCase() : null,
            cantidadReal: props.cantidadReal !== undefined && props.cantidadReal !== null ? Number(props.cantidadReal) : null,
            unidadCantidadId: props.unidadCantidadId ? props.unidadCantidadId.trim().toLowerCase() : null,
            notas: props.notas ? props.notas.trim() : null,
            cosechaId: props.cosechaId ? props.cosechaId.trim().toLowerCase() : null,
            motivoCambio: null,
            confirmadaEn: null,
            confirmadaPorCuentaId: null,
            participaciones,
            consumos,
            creadoEn: new Date(),
        });
    }

    static crearCorreccion(props: {
        empresaId: string;
        ejecucionLaborId: string;
        numero: number;
        versionAnteriorId: string;
        motivoCambio: string;
        versionPrevia: VersionEjecucion;
    }): VersionEjecucion {
        const id = uuidv7();

        const participacionesClonadas = props.versionPrevia.participaciones.map((p) => {
            const intervalosClonados = p.intervalos.map(
                (inv) =>
                    new IntervaloParticipacion({
                        intervalo: new IntervaloTiempo(inv.inicio, inv.fin),
                    }),
            );
            return ParticipacionLabor.crear({
                empresaId: props.empresaId,
                versionEjecucionId: id,
                empleadoId: p.empleadoId,
                cuadrillaId: p.cuadrillaId,
                porcentajeOperativo: p.porcentajeOperativo,
                cantidadIndividual: p.cantidadIndividual,
                intervalos: intervalosClonados,
            });
        });

        const consumosClonados = props.versionPrevia.consumos.map((c) =>
            ConsumoLabor.crear({
                empresaId: props.empresaId,
                versionEjecucionId: id,
                articuloId: c.articuloId,
                almacenId: c.almacenId,
                partidaId: c.partidaId,
                cantidad: c.cantidad,
                unidadId: c.unidadId,
            }),
        );

        return new VersionEjecucion({
            id,
            empresaId: props.empresaId.trim().toLowerCase(),
            ejecucionLaborId: props.ejecucionLaborId.trim().toLowerCase(),
            numero: props.numero,
            versionAnteriorId: props.versionAnteriorId.trim().toLowerCase(),
            estadoVersion: EstadoVersionEjecucion.EN_PREPARACION,
            chacraId: props.versionPrevia.chacraId,
            loteId: props.versionPrevia.loteId,
            implantacionId: props.versionPrevia.implantacionId,
            cicloId: props.versionPrevia.cicloId,
            ubicacionOperativa: props.versionPrevia.ubicacionOperativa,
            inicioReal: props.versionPrevia.inicioReal,
            finReal: props.versionPrevia.finReal,
            superficieReal: props.versionPrevia.superficieReal,
            unidadSuperficieId: props.versionPrevia.unidadSuperficieId,
            cantidadReal: props.versionPrevia.cantidadReal,
            unidadCantidadId: props.versionPrevia.unidadCantidadId,
            notas: props.versionPrevia.notas,
            cosechaId: props.versionPrevia.cosechaId,
            motivoCambio: props.motivoCambio.trim(),
            confirmadaEn: null,
            confirmadaPorCuentaId: null,
            participaciones: participacionesClonadas,
            consumos: consumosClonados,
            creadoEn: new Date(),
        });
    }

    static reconstituir(props: PropsReconstituirVersionEjecucion): VersionEjecucion {
        return new VersionEjecucion(props);
    }

    setEjecucionLaborId(id: string): void {
        this._ejecucionLaborId = id;
        for (const p of this._participaciones) p.setVersionEjecucionId(this._id);
        for (const c of this._consumos) c.setVersionEjecucionId(this._id);
    }

    actualizarDatosOperativos(params: {
        finReal?: Date | null;
        superficieReal?: number | null;
        unidadSuperficieId?: string | null;
        cantidadReal?: number | null;
        unidadCantidadId?: string | null;
        notas?: string | null;
    }): void {
        if (this._estadoVersion === EstadoVersionEjecucion.CONFIRMADA) {
            throw new ErrorHechoConfirmadoInmutable();
        }
        if (params.finReal !== undefined) this._finReal = params.finReal;
        if (params.superficieReal !== undefined) this._superficieReal = params.superficieReal;
        if (params.unidadSuperficieId !== undefined) this._unidadSuperficieId = params.unidadSuperficieId;
        if (params.cantidadReal !== undefined) this._cantidadReal = params.cantidadReal;
        if (params.unidadCantidadId !== undefined) this._unidadCantidadId = params.unidadCantidadId;
        if (params.notas !== undefined) this._notas = params.notas;
    }

    agregarParticipaciones(participaciones: ParticipacionLabor[]): void {
        if (this._estadoVersion === EstadoVersionEjecucion.CONFIRMADA) {
            throw new ErrorHechoConfirmadoInmutable();
        }
        for (const p of participaciones) {
            p.setVersionEjecucionId(this._id);
            this._participaciones.push(p);
        }
    }

    reemplazarParticipaciones(participaciones: ParticipacionLabor[]): void {
        if (this._estadoVersion === EstadoVersionEjecucion.CONFIRMADA) {
            throw new ErrorHechoConfirmadoInmutable();
        }
        this._participaciones = [];
        this.agregarParticipaciones(participaciones);
    }

    agregarConsumos(consumos: ConsumoLabor[]): void {
        if (this._estadoVersion === EstadoVersionEjecucion.CONFIRMADA) {
            throw new ErrorHechoConfirmadoInmutable();
        }
        for (const c of consumos) {
            c.setVersionEjecucionId(this._id);
            this._consumos.push(c);
        }
    }

    reemplazarConsumos(consumos: ConsumoLabor[]): void {
        if (this._estadoVersion === EstadoVersionEjecucion.CONFIRMADA) {
            throw new ErrorHechoConfirmadoInmutable();
        }
        this._consumos = [];
        this.agregarConsumos(consumos);
    }

    confirmar(cuentaId: string, fecha?: Date): void {
        if (this._estadoVersion !== EstadoVersionEjecucion.EN_PREPARACION) {
            throw new ErrorVersionInvalida(
                `Solo se puede confirmar una versión en estado EN_PREPARACION. Estado actual: ${this._estadoVersion}.`,
            );
        }
        this._estadoVersion = EstadoVersionEjecucion.CONFIRMADA;
        this._confirmadaPorCuentaId = cuentaId;
        this._confirmadaEn = fecha ?? new Date();
    }

    sustituir(): void {
        if (this._estadoVersion !== EstadoVersionEjecucion.CONFIRMADA) {
            throw new ErrorVersionInvalida(
                `Solo se puede sustituir una versión en estado CONFIRMADA. Estado actual: ${this._estadoVersion}.`,
            );
        }
        this._estadoVersion = EstadoVersionEjecucion.SUSTITUIDA;
    }

    anular(): void {
        this._estadoVersion = EstadoVersionEjecucion.ANULADA;
    }

    // Getters
    get id(): string {
        return this._id;
    }
    get empresaId(): string {
        return this._empresaId;
    }
    get ejecucionLaborId(): string | null {
        return this._ejecucionLaborId;
    }
    get numero(): number {
        return this._numero;
    }
    get versionAnteriorId(): string | null {
        return this._versionAnteriorId;
    }
    get estadoVersion(): EstadoVersionEjecucion {
        return this._estadoVersion;
    }
    get estado(): EstadoVersionEjecucion {
        return this._estadoVersion;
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
    get inicioReal(): Date {
        return this._inicioReal;
    }
    get finReal(): Date | null {
        return this._finReal;
    }
    get superficieReal(): number | null {
        return this._superficieReal;
    }
    get unidadSuperficieId(): string | null {
        return this._unidadSuperficieId;
    }
    get cantidadReal(): number | null {
        return this._cantidadReal;
    }
    get unidadCantidadId(): string | null {
        return this._unidadCantidadId;
    }
    get notas(): string | null {
        return this._notas;
    }
    get cosechaId(): string | null {
        return this._cosechaId;
    }
    get motivoCambio(): string | null {
        return this._motivoCambio;
    }
    get confirmadaEn(): Date | null {
        return this._confirmadaEn;
    }
    get confirmadaPorCuentaId(): string | null {
        return this._confirmadaPorCuentaId;
    }
    get participaciones(): ParticipacionLabor[] {
        return [...this._participaciones];
    }
    get consumos(): ConsumoLabor[] {
        return [...this._consumos];
    }
    get creadoEn(): Date {
        return this._creadoEn;
    }
    get esVigente(): boolean {
        return this._estadoVersion === EstadoVersionEjecucion.CONFIRMADA;
    }
    get motivoCorreccion(): MotivoCorreccion | null {
        return this._motivoCambio ? new MotivoCorreccion(this._motivoCambio) : null;
    }
}
