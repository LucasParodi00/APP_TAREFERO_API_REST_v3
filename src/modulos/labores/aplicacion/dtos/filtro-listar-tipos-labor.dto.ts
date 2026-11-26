import { EstadoTipoLabor } from '../../dominio/enumeraciones';

export interface FiltroListarTiposLaborDto {
    estado?: EstadoTipoLabor;
    limite?: number;
    desplazamiento?: number;
}
