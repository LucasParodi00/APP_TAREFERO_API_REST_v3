import { PoligonoGeoJson, SuperficieHectareas } from '../objetos-valor';
import { ErrorVersionGeometricaInvalida } from '../errores';

export interface ParametrosCrearVersionGeometrica {
    id: string;
    empresaId: string;
    loteId: string;
    geometria: PoligonoGeoJson;
    superficieHectareas: SuperficieHectareas;
    vigenteDesde: Date;
    vigenteHasta?: Date | null;
    motivo: string;
    creadoEn: Date;
    creadoPor: string;
}

export class VersionGeometrica {
    private readonly _id: string;
    private readonly _empresaId: string;
    private readonly _loteId: string;
    private readonly _geometria: PoligonoGeoJson;
    private readonly _superficieHectareas: SuperficieHectareas;
    private readonly _vigenteDesde: Date;
    private _vigenteHasta: Date | null;
    private readonly _motivo: string;
    private readonly _creadoEn: Date;
    private readonly _creadoPor: string;

    private constructor(params: ParametrosCrearVersionGeometrica) {
        this._id = params.id;
        this._empresaId = params.empresaId;
        this._loteId = params.loteId;
        this._geometria = params.geometria;
        this._superficieHectareas = params.superficieHectareas;
        this._vigenteDesde = params.vigenteDesde;
        this._vigenteHasta = params.vigenteHasta ?? null;
        this._motivo = params.motivo;
        this._creadoEn = params.creadoEn;
        this._creadoPor = params.creadoPor;
    }

    public static crear(params: ParametrosCrearVersionGeometrica): VersionGeometrica {
        if (!params.id || !params.empresaId || !params.loteId) {
            throw new ErrorVersionGeometricaInvalida('Los identificadores de la versión geométrica son obligatorios.');
        }
        if (!params.geometria) {
            throw new ErrorVersionGeometricaInvalida('La geometría es obligatoria.');
        }
        if (!params.superficieHectareas) {
            throw new ErrorVersionGeometricaInvalida('La superficie en hectáreas es obligatoria.');
        }
        if (!params.motivo || params.motivo.trim().length === 0) {
            throw new ErrorVersionGeometricaInvalida('El motivo de la versión geométrica es obligatorio.');
        }

        return new VersionGeometrica(params);
    }

    public static reconstituir(params: ParametrosCrearVersionGeometrica): VersionGeometrica {
        return new VersionGeometrica(params);
    }

    get id(): string {
        return this._id;
    }

    get empresaId(): string {
        return this._empresaId;
    }

    get loteId(): string {
        return this._loteId;
    }

    get geometria(): PoligonoGeoJson {
        return this._geometria;
    }

    get superficieHectareas(): SuperficieHectareas {
        return this._superficieHectareas;
    }

    get vigenteDesde(): Date {
        return this._vigenteDesde;
    }

    get vigenteHasta(): Date | null {
        return this._vigenteHasta;
    }

    get motivo(): string {
        return this._motivo;
    }

    get creadoEn(): Date {
        return this._creadoEn;
    }

    get creadoPor(): string {
        return this._creadoPor;
    }

    public esVigente(): boolean {
        return this._vigenteHasta === null;
    }

    public cerrarVigencia(fechaHora: Date): void {
        if (!this.esVigente()) {
            throw new ErrorVersionGeometricaInvalida('La versión geométrica ya se encuentra cerrada.');
        }
        this._vigenteHasta = fechaHora;
    }
}
