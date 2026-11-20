import { MapeadorLoteTypeOrm } from '../../infraestructura/persistencia/mapeador-lote.typeorm';
import { Lote } from '../../dominio/agregados/lote';
import { VersionGeometrica } from '../../dominio/entidades/version-geometrica';
import { CodigoLote, NombreLote, PoligonoGeoJson, SuperficieHectareas } from '../../dominio/objetos-valor';
import { CondicionGeometricaLote, TipoSuelo, SistemaRiegoPrincipal } from '../../dominio/enumeraciones';

describe('T10 - MapeadorLoteTypeOrm', () => {
    const ahora = new Date('2026-11-19T10:00:00Z');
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

    it('debe mapear un Lote delimitado a entidad TypeORM y viceversa conservando propiedades y versión', () => {
        const versionVigente = VersionGeometrica.crear({
            id: 'ver-001',
            empresaId: 'emp-001',
            loteId: 'lot-001',
            geometria: PoligonoGeoJson.crear(poligonoValido),
            superficieHectareas: SuperficieHectareas.crear(18.5),
            vigenteDesde: ahora,
            motivo: 'Delimitación inicial',
            creadoEn: ahora,
            creadoPor: 'usr-admin',
        });

        const loteDominio = Lote.crear({
            id: 'lot-001',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: CodigoLote.crear('L-01'),
            nombre: NombreLote.crear('Lote Norte'),
            tipoSuelo: TipoSuelo.FRANCO,
            sistemaRiego: SistemaRiegoPrincipal.GOTEO,
            notas: 'Notas de prueba',
            delimitacionInicial: versionVigente,
            creadoPor: 'usr-admin',
            creadoEn: ahora,
        });

        const entidad = MapeadorLoteTypeOrm.aEntidad(loteDominio);
        expect(entidad.id).toBe('lot-001');
        expect(entidad.empresaId).toBe('emp-001');
        expect(entidad.chacraId).toBe('cha-001');
        expect(entidad.codigo).toBe('L-01');
        expect(entidad.codigoNormalizado).toBe('l-01');
        expect(entidad.nombre).toBe('Lote Norte');
        expect(entidad.tipoSuelo).toBe('FRANCO');
        expect(entidad.sistemaRiego).toBe('GOTEO');
        expect(entidad.notas).toBe('Notas de prueba');
        expect(entidad.estado).toBe('ACTIVO');
        expect(entidad.version).toBe(1);

        const versionEntidad = MapeadorLoteTypeOrm.versionAEntidad(versionVigente);
        expect(versionEntidad.id).toBe('ver-001');
        expect(versionEntidad.superficieHectareas).toBe(18.5);
        expect(versionEntidad.vigenteHasta).toBeNull();

        const reconstituido = MapeadorLoteTypeOrm.aDominio(entidad, [versionEntidad]);
        expect(reconstituido.id).toBe('lot-001');
        expect(reconstituido.codigo.valor).toBe('L-01');
        expect(reconstituido.codigo.claveNormalizada).toBe('l-01');
        expect(reconstituido.condicionGeometrica).toBe(CondicionGeometricaLote.DELIMITADO);
        expect(reconstituido.superficieOficialHectareas).toBe(18.5);
        expect(reconstituido.versionGeometricaVigente?.id).toBe('ver-001');
        expect(reconstituido.versionesGeometricas).toHaveLength(1);
    });

    it('debe mapear un Lote sin delimitar correctamente', () => {
        const loteSinDelim = Lote.crear({
            id: 'lot-002',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: CodigoLote.crear('L-02'),
            nombre: NombreLote.crear('Lote Sin Delimitar'),
            creadoPor: 'usr-admin',
            creadoEn: ahora,
        });

        const entidad = MapeadorLoteTypeOrm.aEntidad(loteSinDelim);
        const reconstituido = MapeadorLoteTypeOrm.aDominio(entidad, []);

        expect(reconstituido.condicionGeometrica).toBe(CondicionGeometricaLote.SIN_DELIMITAR);
        expect(reconstituido.superficieOficialHectareas).toBeNull();
        expect(reconstituido.versionGeometricaVigente).toBeNull();
        expect(reconstituido.versionesGeometricas).toHaveLength(0);
    });
});
