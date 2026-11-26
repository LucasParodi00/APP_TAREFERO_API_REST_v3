import { ErrorSuperficieInvalida } from '../errores/errores-labores';

export interface PropsAlcanceCuantificado {
    cantidad?: number | null;
    unidadId?: string | null;
    superficieEstimadaHectareas?: number | null;
}

export class AlcanceCuantificado {
    readonly cantidad: number | null;
    readonly unidadId: string | null;
    readonly superficieEstimadaHectareas: number | null;

    constructor(props?: PropsAlcanceCuantificado) {
        if (props?.cantidad !== undefined && props?.cantidad !== null) {
            if (props.cantidad <= 0 || isNaN(props.cantidad)) {
                throw new Error('La cantidad planificada debe ser mayor a cero.');
            }
            this.cantidad = Number(props.cantidad);
        } else {
            this.cantidad = null;
        }

        this.unidadId = props?.unidadId ? props.unidadId.trim() : null;

        if (props?.superficieEstimadaHectareas !== undefined && props?.superficieEstimadaHectareas !== null) {
            if (props.superficieEstimadaHectareas <= 0 || isNaN(props.superficieEstimadaHectareas)) {
                throw new ErrorSuperficieInvalida('La superficie estimada debe ser un valor positivo en hectáreas.');
            }
            this.superficieEstimadaHectareas = Number(props.superficieEstimadaHectareas);
        } else {
            this.superficieEstimadaHectareas = null;
        }

        Object.freeze(this);
    }
}
