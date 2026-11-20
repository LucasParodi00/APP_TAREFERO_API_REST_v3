import type { EstadoLote, CondicionGeometricaLote } from '../../dominio/enumeraciones';

export interface LoteResumenLectura {
    id: string;
    empresaId: string;
    chacraId: string;
    codigo: string;
    nombre: string;
    estado: EstadoLote;
    condicionGeometrica: CondicionGeometricaLote;
    superficieOficialHectareas: number | null;
    version: number;
}
