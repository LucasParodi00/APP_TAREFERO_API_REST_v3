import { TipoContextoRequerido } from '../../dominio/enumeraciones';
import { SolicitudMagnitudDto } from './solicitud-crear-tipo-labor.dto';

export interface SolicitudModificarTipoLaborDto {
    nombre: string;
    descripcion?: string | null;
    contextosRequeridos: TipoContextoRequerido[];
    magnitudes: SolicitudMagnitudDto[];
}
