import { EstadoOrdenLabor } from '../../dominio/enumeraciones';

export interface FiltroListarOrdenesLaborDto {
    campaniaId?: string;
    estado?: EstadoOrdenLabor;
    loteId?: string;
    chacraId?: string;
    tipoLaborId?: string;
    limite?: number;
    desplazamiento?: number;
}
