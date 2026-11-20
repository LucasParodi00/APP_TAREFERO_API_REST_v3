import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { ErrorMembresiaCuadrillaInvalida } from '../errores';

export interface PropiedadesMembresiaCuadrilla {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    cuadrillaId: IdentificadorUuid;
    empleadoId: IdentificadorUuid;
    inicio: FechaCivil;
    fin?: FechaCivil | null;
}

export class MembresiaCuadrilla {
    readonly id: IdentificadorUuid;
    readonly empresaId: IdentificadorUuid;
    readonly cuadrillaId: IdentificadorUuid;
    readonly empleadoId: IdentificadorUuid;
    readonly inicio: FechaCivil;
    private _fin: FechaCivil | null;

    constructor(props: PropiedadesMembresiaCuadrilla) {
        this.id = props.id;
        this.empresaId = props.empresaId;
        this.cuadrillaId = props.cuadrillaId;
        this.empleadoId = props.empleadoId;
        this.inicio = props.inicio;
        this._fin = props.fin ?? null;

        if (this._fin && this._fin.valor < this.inicio.valor) {
            throw new ErrorMembresiaCuadrillaInvalida(
                `La fecha de fin de membresía (${this._fin.valor}) no puede ser anterior al inicio (${this.inicio.valor}).`,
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
            throw new ErrorMembresiaCuadrillaInvalida(
                `La fecha de fin de membresía (${fin.valor}) no puede ser anterior al inicio (${this.inicio.valor}).`,
            );
        }
        this._fin = fin;
    }
}
