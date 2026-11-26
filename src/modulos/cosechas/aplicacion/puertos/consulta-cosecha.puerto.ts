import {
    CosechaDetalleLectura,
    PesajeCosechaLectura,
    ResultadoPaginadoCosechas,
} from '../modelos-lectura/cosecha.modelos-lectura';
import { EstadoCosecha } from '../../dominio/enumeraciones/estado-cosecha.enum';

export const CONSULTA_COSECHA = Symbol('CONSULTA_COSECHA');

export interface FiltrosListarCosechas {
    empresaId: string;
    chacraId?: string;
    loteId?: string;
    implantacionId?: string;
    cicloProductivoId?: string;
    estado?: EstadoCosecha;
    limite: number;
    desplazamiento: number;
}

export interface ConsultaCosechaPuerto {
    listarPaginado(filtros: FiltrosListarCosechas): Promise<ResultadoPaginadoCosechas>;
    obtenerDetallePorId(id: string, empresaId: string): Promise<CosechaDetalleLectura | null>;
    listarPesajes(cosechaId: string, empresaId: string): Promise<PesajeCosechaLectura[]>;
}
