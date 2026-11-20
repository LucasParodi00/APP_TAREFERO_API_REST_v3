import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoHabilitacion } from '../enumeraciones';
import { ErrorHabilitacionHistoricaInalterable } from '../errores';

export interface PropiedadesHabilitacionCultivoEmpresa {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    cultivoId: IdentificadorUuid;
    estado?: EstadoHabilitacion;
}

export class HabilitacionCultivoEmpresa {
    private readonly _id: IdentificadorUuid;
    private readonly _empresaId: IdentificadorUuid;
    private readonly _cultivoId: IdentificadorUuid;
    private _estado: EstadoHabilitacion;

    private constructor(props: PropiedadesHabilitacionCultivoEmpresa) {
        this._id = props.id;
        this._empresaId = props.empresaId;
        this._cultivoId = props.cultivoId;
        this._estado = props.estado ?? EstadoHabilitacion.HABILITADA;
    }

    public static crear(props: PropiedadesHabilitacionCultivoEmpresa): HabilitacionCultivoEmpresa {
        return new HabilitacionCultivoEmpresa(props);
    }

    public static reconstituir(props: PropiedadesHabilitacionCultivoEmpresa): HabilitacionCultivoEmpresa {
        return new HabilitacionCultivoEmpresa(props);
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get empresaId(): IdentificadorUuid {
        return this._empresaId;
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

    public habilitar(): void {
        this._estado = EstadoHabilitacion.HABILITADA;
    }

    public inhabilitar(): void {
        this._estado = EstadoHabilitacion.INHABILITADA;
    }

    public validarAlteracionHistorica(intentaAlterarHistoria: boolean): void {
        if (intentaAlterarHistoria) {
            throw new ErrorHabilitacionHistoricaInalterable(
                'Inhabilitar un cultivo no puede alterar ciclos productivos activos ni referencias históricas.',
            );
        }
    }
}
