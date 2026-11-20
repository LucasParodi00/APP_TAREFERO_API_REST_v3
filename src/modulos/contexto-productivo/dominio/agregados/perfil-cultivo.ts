import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { AlcancePerfil, EstadoVersionPerfil } from '../enumeraciones';
import { VersionPerfilCultivo } from '../entidades/version-perfil-cultivo';
import { ErrorPerfilIncompatible, ErrorPerfilNoEncontrado } from '../errores';

export interface PropiedadesPerfilCultivo {
    id: IdentificadorUuid;
    cultivoId: IdentificadorUuid;
    alcance: AlcancePerfil;
    empresaId?: IdentificadorUuid | null;
    loteId?: IdentificadorUuid | null;
    nombre: string;
    descripcion?: string | null;
    versiones?: VersionPerfilCultivo[];
}

export class PerfilCultivo {
    private readonly _id: IdentificadorUuid;
    private readonly _cultivoId: IdentificadorUuid;
    private readonly _alcance: AlcancePerfil;
    private readonly _empresaId: IdentificadorUuid | null;
    private readonly _loteId: IdentificadorUuid | null;
    private _nombre: string;
    private _descripcion: string | null;
    private readonly _versiones: Map<string, VersionPerfilCultivo> = new Map();

    private constructor(props: PropiedadesPerfilCultivo) {
        if (!props.nombre || props.nombre.trim().length === 0 || props.nombre.length > 150) {
            throw new ErrorPerfilIncompatible('El nombre del perfil es obligatorio y debe tener entre 1 y 150 caracteres.');
        }

        if (props.descripcion && props.descripcion.length > 1000) {
            throw new ErrorPerfilIncompatible('La descripción del perfil no puede superar los 1000 caracteres.');
        }

        if (props.alcance === AlcancePerfil.BASE) {
            if (props.empresaId || props.loteId) {
                throw new ErrorPerfilIncompatible('Un perfil de alcance BASE no puede asociarse a una Empresa ni a un Lote.');
            }
        } else if (props.alcance === AlcancePerfil.EMPRESA) {
            if (!props.empresaId || props.loteId) {
                throw new ErrorPerfilIncompatible('Un perfil de alcance EMPRESA requiere empresaId y no puede tener loteId.');
            }
        } else if (props.alcance === AlcancePerfil.LOTE) {
            if (!props.empresaId || !props.loteId) {
                throw new ErrorPerfilIncompatible('Un perfil de alcance LOTE requiere obligatoriamente empresaId y loteId.');
            }
        }

        this._id = props.id;
        this._cultivoId = props.cultivoId;
        this._alcance = props.alcance;
        this._empresaId = props.empresaId ?? null;
        this._loteId = props.loteId ?? null;
        this._nombre = props.nombre.trim();
        this._descripcion = props.descripcion ? props.descripcion.trim() : null;

        if (props.versiones) {
            for (const v of props.versiones) {
                this._versiones.set(v.id.valor, v);
            }
        }
    }

    public static crear(props: PropiedadesPerfilCultivo): PerfilCultivo {
        return new PerfilCultivo(props);
    }

    public static reconstituir(props: PropiedadesPerfilCultivo): PerfilCultivo {
        return new PerfilCultivo(props);
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get cultivoId(): IdentificadorUuid {
        return this._cultivoId;
    }

    public get alcance(): AlcancePerfil {
        return this._alcance;
    }

    public get empresaId(): IdentificadorUuid | null {
        return this._empresaId;
    }

    public get loteId(): IdentificadorUuid | null {
        return this._loteId;
    }

    public get nombre(): string {
        return this._nombre;
    }

    public get descripcion(): string | null {
        return this._descripcion;
    }

    public get versiones(): VersionPerfilCultivo[] {
        return Array.from(this._versiones.values()).sort((a, b) => a.numero - b.numero);
    }

    public obtenerVersion(id: IdentificadorUuid): VersionPerfilCultivo | null {
        return this._versiones.get(id.valor) ?? null;
    }

    public obtenerVersionPublicada(): VersionPerfilCultivo | null {
        for (const v of this._versiones.values()) {
            if (v.esPublicada()) {
                return v;
            }
        }
        return null;
    }

    public crearBorrador(versionPadreId?: IdentificadorUuid | null): VersionPerfilCultivo {
        const siguienteNumero = this.versiones.length > 0 ? Math.max(...this.versiones.map((v) => v.numero)) + 1 : 1;

        const nuevaVersion = VersionPerfilCultivo.crear({
            id: new IdentificadorUuid(randomUUID()),
            perfilId: this._id,
            numero: siguienteNumero,
            versionPadreId: versionPadreId ?? null,
            estado: EstadoVersionPerfil.BORRADOR,
        });

        this._versiones.set(nuevaVersion.id.valor, nuevaVersion);
        return nuevaVersion;
    }

    public publicarVersion(versionId: IdentificadorUuid): void {
        const versionAPublicar = this._versiones.get(versionId.valor);
        if (!versionAPublicar) {
            throw new ErrorPerfilNoEncontrado('La versión indicada no pertenece a este perfil.');
        }

        // CUL-BR-006: Solo una queda PUBLICADA; la sucesora deja la anterior INACTIVA
        for (const v of this._versiones.values()) {
            if (v.esPublicada()) {
                v.inactivar();
            }
        }

        versionAPublicar.publicar();
    }

    public inactivarVersion(versionId: IdentificadorUuid): void {
        const version = this._versiones.get(versionId.valor);
        if (!version) {
            throw new ErrorPerfilNoEncontrado('La versión indicada no pertenece a este perfil.');
        }
        version.inactivar();
    }
}
