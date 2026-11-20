import { CodigoLote, NombreLote, SuperficieHectareas, PoligonoGeoJson, normalizarCodigoLote } from '../../dominio/objetos-valor';
import {
    EstadoLote,
    CondicionGeometricaLote,
    TipoSuelo,
    SistemaRiegoPrincipal,
    validarTipoSuelo,
    validarSistemaRiego,
} from '../../dominio/enumeraciones';
import {
    ErrorCodigoLoteInvalido,
    ErrorNombreLoteInvalido,
    ErrorSuperficieLoteInvalida,
    ErrorGeometriaLoteInvalida,
    ErrorTipoSueloInvalido,
    ErrorSistemaRiegoInvalido,
} from '../../dominio/errores';

describe('T01 - Objetos de valor, enumeraciones y errores de Lote', () => {
    describe('CodigoLote (TER-BR-011, TER-BR-012)', () => {
        it('debe crear un código válido y normalizarlo sin perder la ñ', () => {
            const codigo = CodigoLote.crear('  LÓTE-ñ-01  ');
            expect(codigo.valor).toBe('LÓTE-ñ-01');
            expect(codigo.claveNormalizada).toBe('lote-ñ-01');
        });

        it('normalizarCodigoLote debe igualar códigos con distinta acentuación, mayúsculas y espacios', () => {
            expect(normalizarCodigoLote('  ÁB  ')).toBe(normalizarCodigoLote('ab'));
            expect(normalizarCodigoLote('LOTE   01')).toBe(normalizarCodigoLote('lote 01'));
            expect(normalizarCodigoLote('CAÑA')).toBe('caña');
        });

        it('debe rechazar código vacío, de sólo espacios o mayor a 30 caracteres', () => {
            expect(() => CodigoLote.crear('')).toThrow(ErrorCodigoLoteInvalido);
            expect(() => CodigoLote.crear('   ')).toThrow(ErrorCodigoLoteInvalido);
            expect(() => CodigoLote.crear('A'.repeat(31))).toThrow(ErrorCodigoLoteInvalido);
        });
    });

    describe('NombreLote (TER-BR-010)', () => {
        it('debe crear un nombre válido de hasta 150 caracteres', () => {
            const nombre = NombreLote.crear('  Lote Norte Parcela 1  ');
            expect(nombre.valor).toBe('Lote Norte Parcela 1');
        });

        it('debe rechazar nombre vacío, de sólo espacios o mayor a 150 caracteres', () => {
            expect(() => NombreLote.crear('')).toThrow(ErrorNombreLoteInvalido);
            expect(() => NombreLote.crear('   ')).toThrow(ErrorNombreLoteInvalido);
            expect(() => NombreLote.crear('A'.repeat(151))).toThrow(ErrorNombreLoteInvalido);
        });
    });

    describe('SuperficieHectareas (TER-BR-015)', () => {
        it('debe crear una superficie válida positiva con redondeo a 4 decimales', () => {
            const sup = SuperficieHectareas.crear(12.34567);
            expect(sup.valor).toBe(12.3457);
        });

        it('debe rechazar valores menores o iguales a cero, NaN o no numéricos', () => {
            expect(() => SuperficieHectareas.crear(0)).toThrow(ErrorSuperficieLoteInvalida);
            expect(() => SuperficieHectareas.crear(-5)).toThrow(ErrorSuperficieLoteInvalida);
            expect(() => SuperficieHectareas.crear(Number.NaN)).toThrow(ErrorSuperficieLoteInvalida);
        });
    });

    describe('PoligonoGeoJson (TER-BR-013)', () => {
        const poligonoValido = {
            type: 'Polygon' as const,
            coordinates: [
                [
                    [-54.5, -26.5],
                    [-54.4, -26.5],
                    [-54.4, -26.4],
                    [-54.5, -26.4],
                    [-54.5, -26.5],
                ],
            ],
        };

        it('debe validar y crear un GeoJSON Polygon válido en SRID 4326', () => {
            const geo = PoligonoGeoJson.crear(poligonoValido);
            expect(geo.valor).toEqual(poligonoValido);
            expect(geo.esValido()).toBe(true);
        });

        it('debe permitir polígonos con huecos interiores (anillo exterior + interior)', () => {
            const poligonoConHueco = {
                type: 'Polygon' as const,
                coordinates: [
                    [
                        [-54.6, -26.6],
                        [-54.3, -26.6],
                        [-54.3, -26.3],
                        [-54.6, -26.3],
                        [-54.6, -26.6],
                    ],
                    [
                        [-54.5, -26.5],
                        [-54.4, -26.5],
                        [-54.4, -26.4],
                        [-54.5, -26.4],
                        [-54.5, -26.5],
                    ],
                ],
            };
            const geo = PoligonoGeoJson.crear(poligonoConHueco);
            expect(geo.valor.coordinates.length).toBe(2);
        });

        it('debe rechazar geometrías con tipo distinto a Polygon o nulas', () => {
            expect(() => PoligonoGeoJson.crear(null)).toThrow(ErrorGeometriaLoteInvalida);
            expect(() => PoligonoGeoJson.crear({ type: 'MultiPolygon', coordinates: [] })).toThrow(ErrorGeometriaLoteInvalida);
        });

        it('debe rechazar anillos no cerrados o con menos de 4 puntos', () => {
            const noCerrado = {
                type: 'Polygon' as const,
                coordinates: [
                    [
                        [-54.5, -26.5],
                        [-54.4, -26.5],
                        [-54.4, -26.4],
                        [-54.5, -26.4],
                    ],
                ],
            };
            expect(() => PoligonoGeoJson.crear(noCerrado)).toThrow(ErrorGeometriaLoteInvalida);

            const pocosPuntos = {
                type: 'Polygon' as const,
                coordinates: [
                    [
                        [-54.5, -26.5],
                        [-54.4, -26.5],
                        [-54.5, -26.5],
                    ],
                ],
            };
            expect(() => PoligonoGeoJson.crear(pocosPuntos)).toThrow(ErrorGeometriaLoteInvalida);
        });

        it('debe rechazar coordenadas fuera de rango WGS84', () => {
            const fueraRangoLon = {
                type: 'Polygon' as const,
                coordinates: [
                    [
                        [-190.0, -26.5],
                        [-54.4, -26.5],
                        [-54.4, -26.4],
                        [-190.0, -26.4],
                        [-190.0, -26.5],
                    ],
                ],
            };
            expect(() => PoligonoGeoJson.crear(fueraRangoLon)).toThrow(ErrorGeometriaLoteInvalida);
        });
    });

    describe('Catálogos TipoSuelo (TER-BR-020) y SistemaRiegoPrincipal (TER-BR-021)', () => {
        it('debe validar valores válidos de TipoSuelo', () => {
            expect(validarTipoSuelo('ARCILLOSO')).toBe(TipoSuelo.ARCILLOSO);
            expect(validarTipoSuelo('FRANCO')).toBe(TipoSuelo.FRANCO);
            expect(validarTipoSuelo(undefined)).toBeUndefined();
            expect(validarTipoSuelo(null)).toBeUndefined();
        });

        it('debe rechazar valores inválidos de TipoSuelo', () => {
            expect(() => validarTipoSuelo('GREDOSO')).toThrow(ErrorTipoSueloInvalido);
        });

        it('debe validar valores válidos de SistemaRiegoPrincipal', () => {
            expect(validarSistemaRiego('GOTEO')).toBe(SistemaRiegoPrincipal.GOTEO);
            expect(validarSistemaRiego('SIN_RIEGO')).toBe(SistemaRiegoPrincipal.SIN_RIEGO);
            expect(validarSistemaRiego(undefined)).toBeUndefined();
            expect(validarSistemaRiego(null)).toBeUndefined();
        });

        it('debe rechazar valores inválidos de SistemaRiegoPrincipal', () => {
            expect(() => validarSistemaRiego('PIVOTE_CENTRAL')).toThrow(ErrorSistemaRiegoInvalido);
        });

        it('debe contener las enumeraciones de EstadoLote y CondicionGeometricaLote', () => {
            expect(EstadoLote.ACTIVO).toBe('ACTIVO');
            expect(EstadoLote.INACTIVO).toBe('INACTIVO');
            expect(CondicionGeometricaLote.DELIMITADO).toBe('DELIMITADO');
            expect(CondicionGeometricaLote.SIN_DELIMITAR).toBe('SIN_DELIMITAR');
        });
    });
});
