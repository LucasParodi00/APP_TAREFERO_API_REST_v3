import { EstadoCultivo } from '../../dominio/enumeraciones';

export interface CultivoResumenLectura {
    id: string;
    codigo: string;
    nombre: string;
    estado: EstadoCultivo;
}

export interface CultivoDetalleLectura {
    id: string;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    estado: EstadoCultivo;
    totalVariedades?: number;
}
