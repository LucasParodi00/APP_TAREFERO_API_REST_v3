import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoHabilitacion } from '../enumeraciones';
import { ErrorVariedadNoHabilitada } from '../errores';

export interface PropiedadesHabilitacionVariedadEmpresa {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    variedadId: IdentificadorUuid;
    cultivoId: IdentificadorUuid;
    estado?: EstadoHabilitacion;
}

export interface ParametrosCrearHabilitacionVariedad extends PropiedadesHabilitacionVariedadEmpresa {
    cultivoEstaHabilitado: boolean;
}

export class HabilitacionVariedadEmpresa {
    private readonly _id: IdentificadorUuid;
    private readonly _empresaId: IdentificadorUuid;
    private readonly _variedadId: IdentificadorUuid;
    private readonly _cultivoId: IdentificadorUuid;
    private _estado: EstadoHabilitacion;

    private constructor(props: PropiedadesHabilitacionVariedadEmpresa) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._variedadId = props.variedadId;
        this._cultivoId = props.cultivoId;
        this._estado = props.estado ?? EstadoHabilitacion.HABILITADA;
    }

    public static crear(params: ParametrosCrearHabilitacionVariedad): HabilitacionVariedadEmpresa {
        if (!params.cultivoEstaHabilitado) {
            throw new ErrorVariedadNoHabilitada(
                'No se puede habilitar una variedad para la empresa si su cultivo no se encuentra habilitado.',
            );
        }

        return new HabilitacionVariedadEmpresa(params);
    }

    public static reconstituir(props: PropiedadesHabilitacionVariedadEmpresa): HabilitacionVariedadEmpresa {
        return new HabilitacionVariedadEmpresa(props);
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get empresaId(): IdentificadorUuid {
        return this._empresaId;
    }

    public get variedadId(): IdentificadorUuid {
        return this._variedadId;
    }

    public get cultivoId(): IdentificadorUuid {
        return this._cultivoId;
    }

    public get estado(): EstadoHabilitacion {
        return this._estado;
    }

    public estaHabilitada(): boolean {
        return this._estado === EstadoHabilitacion.HABILITADA;
    }

    public habilitar(cultivoEstaHabilitado: boolean): void {
        if (!cultivoEstaHabilitado) {
            throw new ErrorVariedadNoHabilitada('No se puede habilitar la variedad si su cultivo no se encuentra habilitado.');
        }
        this._estado = EstadoHabilitacion.HABILITADA;
    }

    public inhabilitar(): void {
        this._estado = EstadoHabilitacion.INHABILITADA;
    }

    public validarUsoEnImplantacion(cultivoEstaHabilitado: boolean): void {
        if (!this.estaHabilitada() || !cultivoEstaHabilitado) {
            throw new ErrorVariedadNoHabilitada(
                'La variedad y su cultivo deben estar activos y habilitados para la empresa para su uso en una implantación.',
            );
        }
    }
}
