import { EstadoHabilitacion } from '../../dominio/enumeraciones';

export interface HabilitacionCultivoLectura {
    id: string;
    empresaId: string;
    cultivoId: string;
    cultivoCodigo: string;
    cultivoNombre: string;
    estado: EstadoHabilitacion;
}

export interface HabilitacionVariedadLectura {
    id: string;
    empresaId: string;
    variedadId: string;
    variedadCodigo: string;
    variedadNombre: string;
    cultivoId: string;
    estado: EstadoHabilitacion;
}
