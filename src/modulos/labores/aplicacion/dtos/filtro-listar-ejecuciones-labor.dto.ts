import { EstadoEjecucionLabor } from '../../dominio/enumeraciones';

export interface FiltroListarEjecucionesLaborDto {
    campaniaId?: string;
    estado?: EstadoEjecucionLabor;
    chacraId?: string;
    loteId?: string;
    tipoLaborId?: string;
    ordenLaborId?: string;
    limite?: number;
    desplazamiento?: number;
}
