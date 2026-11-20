import { IdentificadorUuid } from '../../../../comun/dominio';
import { DestinoCampoPerfil, TipoCampoPerfil } from '../enumeraciones';
import { CodigoCampoPerfil, ValidacionCampoPerfil } from '../objetos-valor';
import { ErrorCampoPerfilInvalido, ErrorUnidadInvalida } from '../errores';

export interface PropiedadesCampoPerfil {
    id: IdentificadorUuid;
    versionPerfilId: IdentificadorUuid;
    codigo: CodigoCampoPerfil;
    nombre: string;
    descripcion?: string | null;
    destino: DestinoCampoPerfil;
    tipo: TipoCampoPerfil;
    obligatorio: boolean;
    unidadId?: IdentificadorUuid | null;
    validaciones?: ValidacionCampoPerfil | null;
}

export class CampoPerfil {
    private readonly _id: IdentificadorUuid;
    private readonly _versionPerfilId: IdentificadorUuid;
    private readonly _codigo: CodigoCampoPerfil;
    private readonly _nombre: string;
    private readonly _descripcion: string | null;
    private readonly _destino: DestinoCampoPerfil;
    private readonly _tipo: TipoCampoPerfil;
    private readonly _obligatorio: boolean;
    private readonly _unidadId: IdentificadorUuid | null;
    private readonly _validaciones: ValidacionCampoPerfil | null;

    private constructor(props: PropiedadesCampoPerfil) {
        if (!props.nombre || props.nombre.trim().length === 0 || props.nombre.length > 150) {
            throw new ErrorCampoPerfilInvalido(
                'El nombre del campo de perfil es obligatorio y debe tener como máximo 150 caracteres.',
            );
        }

        if (props.descripcion && props.descripcion.length > 1000) {
            throw new ErrorCampoPerfilInvalido('La descripción del campo de perfil no puede superar los 1000 caracteres.');
        }

        // CUL-BR-025: DECIMAL exige unidadId
        if (props.tipo === TipoCampoPerfil.DECIMAL) {
            if (!props.unidadId) {
                throw new ErrorUnidadInvalida('Un campo de tipo DECIMAL requiere obligatoriamente una Unidad.');
            }
        } else {
            if (props.unidadId) {
                throw new ErrorCampoPerfilInvalido('Solo los campos de tipo DECIMAL pueden referenciar una Unidad.');
            }
        }

        this._id = props.id;
        this._versionPerfilId = props.versionPerfilId;
        this._codigo = props.codigo;
        this._nombre = props.nombre.trim();
        this._descripcion = props.descripcion ? props.descripcion.trim() : null;
        this._destino = props.destino;
        this._tipo = props.tipo;
        this._obligatorio = props.obligatorio;
        this._unidadId = props.unidadId ?? null;
        this._validaciones = props.validaciones ?? null;
    }

    public static crear(props: PropiedadesCampoPerfil): CampoPerfil {
        return new CampoPerfil(props);
    }

    public static reconstituir(props: PropiedadesCampoPerfil): CampoPerfil {
        return new CampoPerfil(props);
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get versionPerfilId(): IdentificadorUuid {
        return this._versionPerfilId;
    }

    public get codigo(): CodigoCampoPerfil {
        return this._codigo;
    }

    public get nombre(): string {
        return this._nombre;
    }

    public get descripcion(): string | null {
        return this._descripcion;
    }

    public get destino(): DestinoCampoPerfil {
        return this._destino;
    }

    public get tipo(): TipoCampoPerfil {
        return this._tipo;
    }

    public get obligatorio(): boolean {
        return this._obligatorio;
    }

    public get unidadId(): IdentificadorUuid | null {
        return this._unidadId;
    }

    public get validaciones(): ValidacionCampoPerfil | null {
        return this._validaciones;
    }
}
