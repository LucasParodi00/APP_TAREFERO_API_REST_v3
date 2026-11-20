import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoVersionPerfil } from '../enumeraciones';
import { CampoPerfil } from './campo-perfil';
import { ErrorCampoPerfilInvalido, ErrorPerfilIncompatible, ErrorVersionPerfilInmutable } from '../errores';

export interface PropiedadesVersionPerfilCultivo {
    id: IdentificadorUuid;
    perfilId: IdentificadorUuid;
    numero: number;
    versionPadreId?: IdentificadorUuid | null;
    estado?: EstadoVersionPerfil;
    campos?: CampoPerfil[];
}

export class VersionPerfilCultivo {
    private readonly _id: IdentificadorUuid;
    private readonly _perfilId: IdentificadorUuid;
    private readonly _numero: number;
    private readonly _versionPadreId: IdentificadorUuid | null;
    private _estado: EstadoVersionPerfil;
    private readonly _campos: Map<string, CampoPerfil> = new Map();

    private constructor(props: PropiedadesVersionPerfilCultivo) {
        if (!Number.isInteger(props.numero) || props.numero <= 0) {
            throw new ErrorVersionPerfilInmutable('El número de versión debe ser un entero positivo correlativo.');
        }

        this._id = props.id;
        this._perfilId = props.perfilId;
        this._numero = props.numero;
        this._versionPadreId = props.versionPadreId ?? null;
        this._estado = props.estado ?? EstadoVersionPerfil.BORRADOR;

        if (props.campos) {
            for (const c of props.campos) {
                this.agregarCampo(c);
            }
        }
    }

    public static crear(props: PropiedadesVersionPerfilCultivo): VersionPerfilCultivo {
        return new VersionPerfilCultivo(props);
    }

    public static reconstituir(props: PropiedadesVersionPerfilCultivo): VersionPerfilCultivo {
        return new VersionPerfilCultivo(props);
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get perfilId(): IdentificadorUuid {
        return this._perfilId;
    }

    public get numero(): number {
        return this._numero;
    }

    public get versionPadreId(): IdentificadorUuid | null {
        return this._versionPadreId;
    }

    public get estado(): EstadoVersionPerfil {
        return this._estado;
    }

    public get campos(): CampoPerfil[] {
        return Array.from(this._campos.values());
    }

    public esBorrador(): boolean {
        return this._estado === EstadoVersionPerfil.BORRADOR;
    }

    public esPublicada(): boolean {
        return this._estado === EstadoVersionPerfil.PUBLICADA;
    }

    public esInactiva(): boolean {
        return this._estado === EstadoVersionPerfil.INACTIVA;
    }

    public agregarCampo(campo: CampoPerfil): void {
        this.asegurarBorradorModificable();

        const clave = campo.codigo.valor;
        if (this._campos.has(clave)) {
            throw new ErrorCampoPerfilInvalido(`El campo "${clave}" ya existe en esta versión del perfil.`);
        }

        this._campos.set(clave, campo);
    }

    public eliminarCampo(codigo: string): void {
        this.asegurarBorradorModificable();
        this._campos.delete(codigo.trim().toUpperCase());
    }

    public limpiarCampos(): void {
        this.asegurarBorradorModificable();
        this._campos.clear();
    }

    public publicar(): void {
        this.asegurarBorradorModificable();
        this._estado = EstadoVersionPerfil.PUBLICADA;
    }

    public inactivar(): void {
        this._estado = EstadoVersionPerfil.INACTIVA;
    }

    public validarCompatibilidadConPadre(padre: VersionPerfilCultivo): void {
        // CUL-BR-004: una especialización no puede desactivar campos base obligatorios
        for (const campoPadre of padre.campos) {
            if (campoPadre.obligatorio) {
                const campoEspecializado = this._campos.get(campoPadre.codigo.valor);
                if (campoEspecializado && !campoEspecializado.obligatorio) {
                    throw new ErrorPerfilIncompatible(
                        `La especialización no puede desactivar el campo base obligatorio "${campoPadre.codigo.valor}".`,
                    );
                }
            }
        }
    }

    private asegurarBorradorModificable(): void {
        if (this._estado !== EstadoVersionPerfil.BORRADOR) {
            throw new ErrorVersionPerfilInmutable('Una versión publicada o inactiva es inmutable y no puede modificarse.');
        }
    }
}
