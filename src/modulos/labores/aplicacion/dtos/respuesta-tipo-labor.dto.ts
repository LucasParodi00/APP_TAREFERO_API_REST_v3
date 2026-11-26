import { EstadoTipoLabor, TipoContextoRequerido, TipoMagnitud } from '../../dominio/enumeraciones';

export interface RespuestaMagnitudTipoLaborDto {
    id: string;
    magnitud: TipoMagnitud;
    unidadId: string | null;
    requeridaParaConfirmar: boolean;
    permiteAtribucionIndividual: boolean;
}

export interface RespuestaTipoLaborDto {
    id: string;
    empresaId: string;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    contextosRequeridos: TipoContextoRequerido[];
    magnitudes: RespuestaMagnitudTipoLaborDto[];
    estado: EstadoTipoLabor;
    version: number;
    creadoEn: string;
    actualizadoEn: string;
}
