import { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { AlcancePerfil } from '../../dominio/enumeraciones';
import { PerfilDetalleLectura, PerfilResumenLectura, VersionPerfilLectura } from '../modelos-lectura';

export const TOKEN_CONSULTA_PERFILES = Symbol('TOKEN_CONSULTA_PERFILES');

export interface FiltrosConsultaPerfiles {
    cultivoId?: string;
    alcance?: AlcancePerfil;
    empresaId?: string;
    loteId?: string;
}

export interface ConsultaPerfiles {
    listar(criterios: CriteriosPaginacion, filtros?: FiltrosConsultaPerfiles): Promise<ResultadoPaginado<PerfilResumenLectura>>;
    consultarPorId(id: string): Promise<PerfilDetalleLectura | null>;
    consultarVersion(perfilId: string, versionId: string): Promise<VersionPerfilLectura | null>;
    consultarVersionPorNumero(perfilId: string, numero: number): Promise<VersionPerfilLectura | null>;
}
