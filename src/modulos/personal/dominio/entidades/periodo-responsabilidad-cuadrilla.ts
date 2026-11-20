import { IdentificadorUuid, FechaHoraUtc } from '../../../../comun/dominio';
import { ErrorTransicionCuadrillaInvalida } from '../errores';

export interface PropiedadesPeriodoResponsabilidadCuadrilla {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    cuadrillaId: IdentificadorUuid;
    capatazEmpleadoId: IdentificadorUuid;
    inicio: FechaHoraUtc;
    fin?: FechaHoraUtc | null;
    asignadaPorCuentaId: IdentificadorUuid;
}

export class PeriodoResponsabilidadCuadrilla {
    readonly id: IdentificadorUuid;
    readonly empresaId: IdentificadorUuid;
    readonly cuadrillaId: IdentificadorUuid;
    readonly capatazEmpleadoId: IdentificadorUuid;
    readonly inicio: FechaHoraUtc;
    readonly asignadaPorCuentaId: IdentificadorUuid;
    private _fin: FechaHoraUtc | null;

    constructor(props: PropiedadesPeriodoResponsabilidadCuadrilla) {
        this.id = props.id;
        this.empresaId = props.empresaId;
        this.cuadrillaId = props.cuadrillaId;
        this.capatazEmpleadoId = props.capatazEmpleadoId;
        this.inicio = props.inicio;
        this._fin = props.fin ?? null;
        this.asignadaPorCuentaId = props.asignadaPorCuentaId;

        if (this._fin && this._fin.valor < this.inicio.valor) {
            throw new ErrorTransicionCuadrillaInvalida(
                `La fecha y hora de fin de responsabilidad (${this._fin.valor}) no puede ser anterior al inicio (${this.inicio.valor}).`,
            );
        }
    }

    get fin(): FechaHoraUtc | null {
        return this._fin;
    }

    estaVigente(): boolean {
        return this._fin === null;
    }

    cerrar(fin: FechaHoraUtc): void {
        if (fin.valor < this.inicio.valor) {
            throw new ErrorTransicionCuadrillaInvalida(
                `La fecha y hora de fin de responsabilidad (${fin.valor}) no puede ser anterior al inicio (${this.inicio.valor}).`,
            );
        }
        this._fin = fin;
    }
}
