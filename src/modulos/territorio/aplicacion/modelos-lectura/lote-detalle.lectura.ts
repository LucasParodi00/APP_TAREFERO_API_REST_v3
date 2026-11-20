import type { EstadoLote, CondicionGeometricaLote, TipoSuelo, SistemaRiegoPrincipal } from '../../dominio/enumeraciones';
import type { VersionGeometricaLectura } from './version-geometrica.lectura';

export interface LoteDetalleLectura {
    id: string;
    empresaId: string;
    chacraId: string;
    codigo: string;
    nombre: string;
    estado: EstadoLote;
    condicionGeometrica: CondicionGeometricaLote;
    superficieOficialHectareas: number | null;
    tipoSuelo: TipoSuelo | null;
    sistemaRiego: SistemaRiegoPrincipal | null;
    notas: string | null;
    version: number;
    versionGeometricaVigente: VersionGeometricaLectura | null;
    creadoEn: Date;
    actualizadoEn: Date;
    creadoPor: string;
    actualizadoPor: string;
}
