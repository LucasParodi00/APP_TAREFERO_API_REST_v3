import { EstadoVariedad } from '../../dominio/enumeraciones';

export interface VariedadResumenLectura {
    id: string;
    cultivoId: string;
    codigo: string;
    nombre: string;
    estado: EstadoVariedad;
}

export interface VariedadDetalleLectura {
    id: string;
    cultivoId: string;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    estado: EstadoVariedad;
}
