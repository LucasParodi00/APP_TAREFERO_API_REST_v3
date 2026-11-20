import type { GeoJsonPolygon } from '../../dominio/objetos-valor';

export interface VersionGeometricaLectura {
    id: string;
    loteId: string;
    geometria: GeoJsonPolygon;
    superficieHectareas: number;
    vigenteDesde: Date;
    vigenteHasta: Date | null;
    motivo: string;
    creadoEn: Date;
    creadoPor: string;
}
