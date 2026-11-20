import { ErrorGeometriaLoteInvalida } from '../errores';

export interface GeoJsonPolygon {
    type: 'Polygon';
    coordinates: number[][][];
}

export class PoligonoGeoJson {
    private readonly _valor: GeoJsonPolygon;

    private constructor(valor: GeoJsonPolygon) {
        this._valor = valor;
    }

    public static crear(valor: unknown): PoligonoGeoJson {
        if (!valor || typeof valor !== 'object') {
            throw new ErrorGeometriaLoteInvalida('La geometría debe ser un objeto GeoJSON válido.');
        }

        const geo = valor as Record<string, unknown>;
        if (geo.type !== 'Polygon') {
            throw new ErrorGeometriaLoteInvalida('El tipo de geometría debe ser Polygon.');
        }

        if (!Array.isArray(geo.coordinates) || geo.coordinates.length === 0) {
            throw new ErrorGeometriaLoteInvalida('Las coordenadas del polígono no pueden estar vacías.');
        }

        const rings = geo.coordinates as unknown[];
        for (const ring of rings) {
            if (!Array.isArray(ring) || ring.length < 4) {
                throw new ErrorGeometriaLoteInvalida(
                    'Cada anillo del polígono debe tener al menos 4 puntos (3 vértices y el cierre).',
                );
            }

            for (const pt of ring) {
                if (!Array.isArray(pt) || pt.length < 2) {
                    throw new ErrorGeometriaLoteInvalida('Cada punto debe tener al menos dos coordenadas [longitud, latitud].');
                }
                const ptCoord = pt as unknown[];
                const lon = ptCoord[0];
                const lat = ptCoord[1];
                if (typeof lon !== 'number' || Number.isNaN(lon) || !Number.isFinite(lon) || lon < -180 || lon > 180) {
                    throw new ErrorGeometriaLoteInvalida('La longitud debe estar dentro del rango [-180, 180].');
                }
                if (typeof lat !== 'number' || Number.isNaN(lat) || !Number.isFinite(lat) || lat < -90 || lat > 90) {
                    throw new ErrorGeometriaLoteInvalida('La latitud debe estar dentro del rango [-90, 90].');
                }
            }

            const primerPunto = ring[0] as number[];
            const ultimoPunto = ring[ring.length - 1] as number[];
            if (primerPunto[0] !== ultimoPunto[0] || primerPunto[1] !== ultimoPunto[1]) {
                throw new ErrorGeometriaLoteInvalida(
                    'El anillo del polígono debe ser cerrado (primer y último punto idénticos).',
                );
            }
        }

        return new PoligonoGeoJson(geo as unknown as GeoJsonPolygon);
    }

    get valor(): GeoJsonPolygon {
        return this._valor;
    }

    public esValido(): boolean {
        return true;
    }
}
