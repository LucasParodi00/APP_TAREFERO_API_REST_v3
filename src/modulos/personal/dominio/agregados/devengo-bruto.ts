import { Dinero, FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoDevengo } from '../enumeraciones';
import { ComponenteDevengo } from '../entidades';
import { ErrorDevengoBrutoInvalido } from '../errores';

export interface PropsCrearDevengoBruto {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    empleadoId: IdentificadorUuid;
    periodo: string;
    fechaCalculo: FechaCivil;
    componentes: ComponenteDevengo[];
}

export interface PropsReconstituirDevengoBruto {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    empleadoId: IdentificadorUuid;
    periodo: string;
    fechaCalculo: FechaCivil;
    estado: EstadoDevengo;
    totalBruto: Dinero;
    componentes: ComponenteDevengo[];
}

export class DevengoBruto {
    private readonly _componentes: ComponenteDevengo[];

    private constructor(
        public readonly id: IdentificadorUuid,
        public readonly empresaId: IdentificadorUuid,
        public readonly empleadoId: IdentificadorUuid,
        public readonly periodo: string,
        public readonly fechaCalculo: FechaCivil,
        public readonly estado: EstadoDevengo,
        public readonly totalBruto: Dinero,
        componentes: ComponenteDevengo[],
    ) {
        this._componentes = [...componentes];
        Object.freeze(this);
    }

    public static crear(props: PropsCrearDevengoBruto): DevengoBruto {
        if (!props.componentes || props.componentes.length === 0) {
            throw new ErrorDevengoBrutoInvalido('El cálculo de devengo requiere al menos un componente.');
        }

        const monedaBase = props.componentes[0].subtotal.moneda;
        let centavosTotales = 0;

        for (const comp of props.componentes) {
            if (!comp.subtotal.moneda.equals(monedaBase)) {
                throw new ErrorDevengoBrutoInvalido('Todos los componentes del devengo deben tener la misma moneda.');
            }
            centavosTotales += Math.round(parseFloat(comp.subtotal.monto) * 100);
        }

        const totalMontoStr = (centavosTotales / 100).toFixed(2);
        const totalBruto = new Dinero(totalMontoStr, monedaBase);

        return new DevengoBruto(
            props.id,
            props.empresaId,
            props.empleadoId,
            props.periodo,
            props.fechaCalculo,
            EstadoDevengo.CONFIRMADO,
            totalBruto,
            props.componentes,
        );
    }

    public static reconstituir(props: PropsReconstituirDevengoBruto): DevengoBruto {
        return new DevengoBruto(
            props.id,
            props.empresaId,
            props.empleadoId,
            props.periodo,
            props.fechaCalculo,
            props.estado,
            props.totalBruto,
            props.componentes,
        );
    }

    public get componentes(): readonly ComponenteDevengo[] {
        return Object.freeze([...this._componentes]);
    }
}
