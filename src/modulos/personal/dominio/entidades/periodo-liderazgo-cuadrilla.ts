import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { ErrorLiderInvalido } from '../errores';

export interface PropiedadesPeriodoLiderazgoCuadrilla {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    cuadrillaId: IdentificadorUuid;
    empleadoId: IdentificadorUuid;
    inicio: FechaCivil;
    fin?: FechaCivil | null;
}

export class PeriodoLiderazgoCuadrilla {
    readonly id: IdentificadorUuid;
    readonly empresaId: IdentificadorUuid;
    readonly cuadrillaId: IdentificadorUuid;
    readonly empleadoId: IdentificadorUuid;
    readonly inicio: FechaCivil;
    private _fin: FechaCivil | null;

    constructor(props: PropiedadesPeriodoLiderazgoCuadrilla) {
        this.id = props.id;
        this.empresaId = props.empresaId;
        this.cuadrillaId = props.cuadrillaId;
        this.empleadoId = props.empleadoId;
        this.inicio = props.inicio;
        this._fin = props.fin ?? null;

        if (this._fin && this._fin.valor < this.inicio.valor) {
            throw new ErrorLiderInvalido(
                `La fecha de fin de liderazgo (${this._fin.valor}) no puede ser anterior al inicio (${this.inicio.valor}).`,
            );
        }
    }

    get fin(): FechaCivil | null {
        return this._fin;
    }

    estaVigente(): boolean {
        return this._fin === null;
    }

    cerrar(fin: FechaCivil): void {
        if (fin.valor < this.inicio.valor) {
            throw new ErrorLiderInvalido(
                `La fecha de fin de liderazgo (${fin.valor}) no puede ser anterior al inicio (${this.inicio.valor}).`,
            );
        }
        this._fin = fin;
    }
}
