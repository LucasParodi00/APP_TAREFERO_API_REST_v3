import { EstadoFenologicoEntidad } from '../../dominio/enumeraciones';

export interface EstadoFenologicoLectura {
    id: string;
    empresaId: string;
    cultivoId: string;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    orden: number;
    estado: EstadoFenologicoEntidad;
}
