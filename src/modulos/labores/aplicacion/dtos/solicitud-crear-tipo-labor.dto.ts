import { TipoContextoRequerido, TipoMagnitud } from '../../dominio/enumeraciones';

export interface SolicitudMagnitudDto {
    tipoMagnitud: TipoMagnitud;
    unidadId?: string | null;
    requeridaParaConfirmar: boolean;
    permiteAtribucionIndividual: boolean;
}

export interface SolicitudCrearTipoLaborDto {
    codigo: string;
    nombre: string;
    descripcion?: string | null;
    contextosRequeridos: TipoContextoRequerido[];
    magnitudes: SolicitudMagnitudDto[];
}
