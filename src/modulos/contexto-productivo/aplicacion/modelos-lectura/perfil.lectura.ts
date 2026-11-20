import { AlcancePerfil, EstadoVersionPerfil, DestinoCampoPerfil, TipoCampoPerfil } from '../../dominio/enumeraciones';

export interface CampoPerfilLectura {
    id: string;
    versionPerfilId: string;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    destino: DestinoCampoPerfil;
    tipo: TipoCampoPerfil;
    obligatorio: boolean;
    unidadId: string | null;
    validaciones: Record<string, unknown> | null;
}

export interface VersionPerfilLectura {
    id: string;
    perfilId: string;
    numero: number;
    versionPadreId: string | null;
    estado: EstadoVersionPerfil;
    campos: CampoPerfilLectura[];
}

export interface PerfilResumenLectura {
    id: string;
    cultivoId: string;
    alcance: AlcancePerfil;
    empresaId: string | null;
    loteId: string | null;
    nombre: string;
    versionPublicadaNumero: number | null;
}

export interface PerfilDetalleLectura {
    id: string;
    cultivoId: string;
    alcance: AlcancePerfil;
    empresaId: string | null;
    loteId: string | null;
    nombre: string;
    descripcion: string | null;
    versiones: VersionPerfilLectura[];
}
