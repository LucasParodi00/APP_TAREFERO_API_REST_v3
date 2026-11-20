import { Lote } from '../../dominio/agregados/lote';
import { VersionGeometrica } from '../../dominio/entidades/version-geometrica';
import { CodigoLote, NombreLote, SuperficieHectareas, PoligonoGeoJson } from '../../dominio/objetos-valor';
import { EstadoLote, CondicionGeometricaLote, TipoSuelo, SistemaRiegoPrincipal } from '../../dominio/enumeraciones';
import { ErrorTransicionLoteInvalida } from '../../dominio/errores';

describe('T02 - Agregado Lote y Entidad VersionGeometrica', () => {
    const empresaId = 'emp-001';
    const chacraId = 'cha-001';
    const actorId = 'usr-001';
    const fechaBase = new Date('2026-11-19T10:00:00Z');

    const poligonoValido1 = {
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

    const poligonoValido2 = {
        type: 'Polygon' as const,
        coordinates: [
            [
                [-54.55, -26.55],
                [-54.45, -26.55],
                [-54.45, -26.45],
                [-54.55, -26.45],
                [-54.55, -26.55],
            ],
        ],
    };

    function crearVersion(
        id: string,
        loteId: string,
        geo: typeof poligonoValido1,
        sup: number,
        motivo = 'Delimitación inicial',
        fecha = fechaBase,
    ) {
        return VersionGeometrica.crear({
            id,
            empresaId,
            loteId,
            geometria: PoligonoGeoJson.crear(geo),
            superficieHectareas: SuperficieHectareas.crear(sup),
            vigenteDesde: fecha,
            motivo,
            creadoEn: fecha,
            creadoPor: actorId,
        });
    }

    describe('Creación de Lote (TER-ENT-002, TER-BR-017)', () => {
        it('debe crearse ACTIVO y SIN_DELIMITAR cuando no tiene delimitación inicial', () => {
            const lote = Lote.crear({
                id: 'lot-001',
                empresaId,
                chacraId,
                codigo: CodigoLote.crear('L-01'),
                nombre: NombreLote.crear('Lote Norte'),
                tipoSuelo: TipoSuelo.FRANCO,
                sistemaRiego: SistemaRiegoPrincipal.GOTEO,
                notas: 'Notas de prueba',
                creadoPor: actorId,
                creadoEn: fechaBase,
            });

            expect(lote.id).toBe('lot-001');
            expect(lote.empresaId).toBe(empresaId);
            expect(lote.chacraId).toBe(chacraId);
            expect(lote.codigo.valor).toBe('L-01');
            expect(lote.nombre.valor).toBe('Lote Norte');
            expect(lote.estado).toBe(EstadoLote.ACTIVO);
            expect(lote.condicionGeometrica).toBe(CondicionGeometricaLote.SIN_DELIMITAR);
            expect(lote.superficieOficialHectareas).toBeNull();
            expect(lote.versionGeometricaVigente).toBeNull();
            expect(lote.versionesGeometricas).toHaveLength(0);
            expect(lote.version).toBe(1);
        });

        it('debe crearse ACTIVO y DELIMITADO cuando se inicializa con una versión geométrica', () => {
            const versionInicial = crearVersion('ver-001', 'lot-002', poligonoValido1, 15.2);
            const lote = Lote.crear({
                id: 'lot-002',
                empresaId,
                chacraId,
                codigo: CodigoLote.crear('L-02'),
                nombre: NombreLote.crear('Lote Sur'),
                delimitacionInicial: versionInicial,
                creadoPor: actorId,
                creadoEn: fechaBase,
            });

            expect(lote.estado).toBe(EstadoLote.ACTIVO);
            expect(lote.condicionGeometrica).toBe(CondicionGeometricaLote.DELIMITADO);
            expect(lote.superficieOficialHectareas).toBe(15.2);
            expect(lote.versionGeometricaVigente).toBe(versionInicial);
            expect(lote.versionesGeometricas).toHaveLength(1);
        });
    });

    describe('Delimitación y ciclo de versiones (TER-BR-016, TER-ENT-003)', () => {
        it('debe delimitar un lote inicialmente sin delimitar', () => {
            const lote = Lote.crear({
                id: 'lot-001',
                empresaId,
                chacraId,
                codigo: CodigoLote.crear('L-01'),
                nombre: NombreLote.crear('Lote 1'),
                creadoPor: actorId,
                creadoEn: fechaBase,
            });

            const nuevaVersion = crearVersion('ver-001', 'lot-001', poligonoValido1, 10.5);
            const fechaDelim = new Date('2026-11-19T11:00:00Z');

            lote.delimitar(nuevaVersion, 'usr-delimitador', fechaDelim);

            expect(lote.condicionGeometrica).toBe(CondicionGeometricaLote.DELIMITADO);
            expect(lote.superficieOficialHectareas).toBe(10.5);
            expect(lote.versionGeometricaVigente?.id).toBe('ver-001');
            expect(lote.versionGeometricaVigente?.esVigente()).toBe(true);
            expect(lote.version).toBe(2);
            expect(lote.actualizadoPor).toBe('usr-delimitador');
        });

        it('debe cerrar la versión anterior al delimitar nuevamente', () => {
            const v1 = crearVersion('ver-001', 'lot-001', poligonoValido1, 10.5, 'Inicial');
            const lote = Lote.crear({
                id: 'lot-001',
                empresaId,
                chacraId,
                codigo: CodigoLote.crear('L-01'),
                nombre: NombreLote.crear('Lote 1'),
                delimitacionInicial: v1,
                creadoPor: actorId,
                creadoEn: fechaBase,
            });

            const fechaCambio = new Date('2026-11-19T12:00:00Z');
            const v2 = crearVersion('ver-002', 'lot-001', poligonoValido2, 12.0, 'Corrección por mensura', fechaCambio);

            lote.delimitar(v2, 'usr-agrimensor', fechaCambio);

            expect(lote.versionGeometricaVigente?.id).toBe('ver-002');
            expect(lote.versionGeometricaVigente?.esVigente()).toBe(true);
            expect(v1.esVigente()).toBe(false);
            expect(v1.vigenteHasta).toEqual(fechaCambio);
            expect(lote.versionesGeometricas).toHaveLength(2);
            expect(lote.superficieOficialHectareas).toBe(12.0);
            expect(lote.version).toBe(2);
        });
    });

    describe('Modificación de datos descriptivos (TER-BR-010, TER-BR-012, TER-BR-018)', () => {
        it('debe modificar datos descriptivos e incrementar versión conservando código y chacra', () => {
            const lote = Lote.crear({
                id: 'lot-001',
                empresaId,
                chacraId,
                codigo: CodigoLote.crear('L-01'),
                nombre: NombreLote.crear('Nombre Inicial'),
                creadoPor: actorId,
                creadoEn: fechaBase,
            });

            const fechaMod = new Date('2026-11-19T11:30:00Z');
            lote.modificarDatosDescriptivos({
                nombre: NombreLote.crear('Nombre Modificado'),
                tipoSuelo: TipoSuelo.ARCILLOSO,
                sistemaRiego: SistemaRiegoPrincipal.ASPERSION,
                notas: 'Nuevas notas',
                actualizadoPor: 'usr-modificador',
                actualizadoEn: fechaMod,
            });

            expect(lote.nombre.valor).toBe('Nombre Modificado');
            expect(lote.tipoSuelo).toBe(TipoSuelo.ARCILLOSO);
            expect(lote.sistemaRiego).toBe(SistemaRiegoPrincipal.ASPERSION);
            expect(lote.notas).toBe('Nuevas notas');
            expect(lote.version).toBe(2);
            expect(lote.actualizadoPor).toBe('usr-modificador');
            expect(lote.actualizadoEn).toEqual(fechaMod);
        });
    });

    describe('Transiciones de estado: inactivar y reactivar (TER-BR-017, TER-BR-018)', () => {
        it('debe inactivar un lote ACTIVO', () => {
            const lote = Lote.crear({
                id: 'lot-001',
                empresaId,
                chacraId,
                codigo: CodigoLote.crear('L-01'),
                nombre: NombreLote.crear('Lote 1'),
                creadoPor: actorId,
                creadoEn: fechaBase,
            });

            const fechaInactivacion = new Date('2026-11-19T13:00:00Z');
            lote.inactivar('usr-inactivador', fechaInactivacion);

            expect(lote.estado).toBe(EstadoLote.INACTIVO);
            expect(lote.version).toBe(2);
            expect(lote.actualizadoPor).toBe('usr-inactivador');
        });

        it('debe rechazar inactivar un lote ya INACTIVO', () => {
            const lote = Lote.crear({
                id: 'lot-001',
                empresaId,
                chacraId,
                codigo: CodigoLote.crear('L-01'),
                nombre: NombreLote.crear('Lote 1'),
                creadoPor: actorId,
                creadoEn: fechaBase,
            });
            lote.inactivar('usr-inactivador', new Date());

            expect(() => lote.inactivar('usr-inactivador', new Date())).toThrow(ErrorTransicionLoteInvalida);
        });

        it('debe reactivar un lote INACTIVO', () => {
            const lote = Lote.crear({
                id: 'lot-001',
                empresaId,
                chacraId,
                codigo: CodigoLote.crear('L-01'),
                nombre: NombreLote.crear('Lote 1'),
                creadoPor: actorId,
                creadoEn: fechaBase,
            });
            lote.inactivar('usr-inactivador', new Date());

            const fechaReactivacion = new Date('2026-11-19T14:00:00Z');
            lote.reactivar('usr-reactivador', fechaReactivacion);

            expect(lote.estado).toBe(EstadoLote.ACTIVO);
            expect(lote.version).toBe(3);
            expect(lote.actualizadoPor).toBe('usr-reactivador');
        });

        it('debe rechazar reactivar un lote ya ACTIVO', () => {
            const lote = Lote.crear({
                id: 'lot-001',
                empresaId,
                chacraId,
                codigo: CodigoLote.crear('L-01'),
                nombre: NombreLote.crear('Lote 1'),
                creadoPor: actorId,
                creadoEn: fechaBase,
            });

            expect(() => lote.reactivar('usr-reactivador', new Date())).toThrow(ErrorTransicionLoteInvalida);
        });
    });
});
