import { Observacion, ParametrosRegistrarObservacion } from '../../dominio/agregados/observacion';
import { EvidenciaObservacion } from '../../dominio/entidades/evidencia-observacion';
import { PuntoGeografico } from '../../dominio/objetos-valor/punto-geografico.vo';
import { UrgenciaObservacion, EstadoObservacion } from '../../dominio/enumeraciones';
import {
    ErrorUbicacionInconsistente,
    ErrorUrgenciaInvalida,
    ErrorTransicionInvalida,
    ErrorCorreccionInvalida,
    ErrorPuntoGeograficoInvalido,
    ErrorEmpresaInconsistente,
} from '../../dominio/errores/errores-observaciones';

describe('Observacion (Dominio - OBS-ENT-003, OBS-ENT-007, OBS-BR-008 a OBS-BR-024)', () => {
    const ahora = new Date('2026-11-20T10:00:00Z');
    const empresaId = '019349c8-0000-7000-8000-000000000099';
    const cuentaId = '019349c8-0000-7000-8000-000000000088';
    const tipoId = '019349c8-0000-7000-8000-000000000001';

    const paramsBase: ParametrosRegistrarObservacion = {
        id: '019349c8-0000-7000-8000-000000000100',
        empresaId,
        tipoObservacionId: tipoId,
        nota: 'Se observa caída de poste en lindero norte',
        urgencia: UrgenciaObservacion.ALTA,
        observadoEn: ahora,
        registradoPorCuentaId: cuentaId,
        puntoGeografico: PuntoGeografico.crear(-27.36708, -55.89608),
        creadoEn: ahora,
    };

    describe('PuntoGeografico (Objeto de Valor)', () => {
        it('debe crear un punto geográfico válido', () => {
            const punto = PuntoGeografico.crear(-27.36708, -55.89608);
            expect(punto.latitud).toBe(-27.36708);
            expect(punto.longitud).toBe(-55.89608);
        });

        it('debe rechazar latitudes fuera del rango [-90, 90]', () => {
            expect(() => PuntoGeografico.crear(95, -55)).toThrow(ErrorPuntoGeograficoInvalido);
            expect(() => PuntoGeografico.crear(-95, -55)).toThrow(ErrorPuntoGeograficoInvalido);
        });

        it('debe rechazar longitudes fuera del rango [-180, 180]', () => {
            expect(() => PuntoGeografico.crear(-27, 185)).toThrow(ErrorPuntoGeograficoInvalido);
            expect(() => PuntoGeografico.crear(-27, -185)).toThrow(ErrorPuntoGeograficoInvalido);
        });

        it('debe comparar igualdad por valor', () => {
            const p1 = PuntoGeografico.crear(-27.36, -55.89);
            const p2 = PuntoGeografico.crear(-27.36, -55.89);
            const p3 = PuntoGeografico.crear(-27.37, -55.89);

            expect(p1.equals(p2)).toBe(true);
            expect(p1.equals(p3)).toBe(false);
        });
    });

    describe('Registro de Observación e Invariantes de Ubicación (OBS-BR-009)', () => {
        it('debe registrar observación con punto geográfico y estado REGISTRADA', () => {
            const obs = Observacion.registrar(paramsBase);

            expect(obs.id).toBe(paramsBase.id);
            expect(obs.empresaId).toBe(empresaId);
            expect(obs.tipoObservacionId).toBe(tipoId);
            expect(obs.nota).toBe(paramsBase.nota);
            expect(obs.urgencia).toBe(UrgenciaObservacion.ALTA);
            expect(obs.estado).toBe(EstadoObservacion.REGISTRADA);
            expect(obs.version).toBe(1);
            expect(obs.puntoGeografico).toBeDefined();
            expect(obs.puntoGeografico?.latitud).toBe(-27.36708);
            expect(obs.evidencias).toHaveLength(0);
        });

        it('debe aceptar observación sin punto pero con descripción de ubicación (OBS-BR-009)', () => {
            const obs = Observacion.registrar({
                ...paramsBase,
                puntoGeografico: null,
                ubicacionDescripcion: 'Cerca del galpón de herramientas principal',
            });

            expect(obs.ubicacionDescripcion).toBe('Cerca del galpón de herramientas principal');
            expect(obs.puntoGeografico).toBeNull();
        });

        it('debe aceptar observación con chacraId aunque no tenga punto ni descripción (OBS-BR-009)', () => {
            const obs = Observacion.registrar({
                ...paramsBase,
                puntoGeografico: null,
                chacraId: '019349c8-0000-7000-8000-000000000200',
            });

            expect(obs.chacraId).toBe('019349c8-0000-7000-8000-000000000200');
        });

        it('debe rechazar observación si no tiene ninguna referencia ni descripción textual (OBS-BR-009)', () => {
            expect(() =>
                Observacion.registrar({
                    ...paramsBase,
                    puntoGeografico: null,
                    chacraId: null,
                    loteId: null,
                    implantacionId: null,
                    ubicacionDescripcion: null,
                }),
            ).toThrow(ErrorUbicacionInconsistente);
        });

        it('debe rechazar nota vacía o mayor a 2000 caracteres', () => {
            expect(() =>
                Observacion.registrar({
                    ...paramsBase,
                    nota: '   ',
                }),
            ).toThrow();

            expect(() =>
                Observacion.registrar({
                    ...paramsBase,
                    nota: 'A'.repeat(2001),
                }),
            ).toThrow();
        });
    });

    describe('Evidencias (OBS-ENT-007, OBS-BR-013)', () => {
        it('debe permitir adjuntar múltiples evidencias válidas', () => {
            const obs = Observacion.registrar(paramsBase);
            const evidencia1 = EvidenciaObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000301',
                empresaId,
                observacionId: obs.id,
                archivoId: '019349c8-0000-7000-8000-000000000401',
                descripcion: 'Foto del alambrado caído',
                vinculadoPorCuentaId: cuentaId,
                vinculadoEn: ahora,
            });

            obs.adjuntarEvidencia(evidencia1);
            expect(obs.evidencias).toHaveLength(1);
            expect(obs.evidencias[0].archivoId).toBe('019349c8-0000-7000-8000-000000000401');
            expect(obs.evidencias[0].descripcion).toBe('Foto del alambrado caído');
        });

        it('debe rechazar evidencia de otra empresa (OBS-BR-008)', () => {
            const obs = Observacion.registrar(paramsBase);
            const evidenciaAjena = EvidenciaObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000302',
                empresaId: '019349c8-0000-7000-8000-999999999999',
                observacionId: obs.id,
                archivoId: '019349c8-0000-7000-8000-000000000402',
                vinculadoPorCuentaId: cuentaId,
                vinculadoEn: ahora,
            });

            expect(() => obs.adjuntarEvidencia(evidenciaAjena)).toThrow(ErrorEmpresaInconsistente);
        });
    });

    describe('Ciclo de vida y transiciones (OBS-BR-019)', () => {
        it('debe permitir transicionar de REGISTRADA a EN_ATENCION y luego a RESUELTA', () => {
            const obs = Observacion.registrar(paramsBase);
            expect(obs.estado).toBe(EstadoObservacion.REGISTRADA);

            obs.marcarEnAtencion(new Date('2026-11-20T11:00:00Z'));
            expect(obs.estado).toBe(EstadoObservacion.EN_ATENCION);

            obs.resolver(new Date('2026-11-20T12:00:00Z'));
            expect(obs.estado).toBe(EstadoObservacion.RESUELTA);
        });

        it('debe rechazar transiciones inválidas (ej. RESUELTA a BORRADOR)', () => {
            const obs = Observacion.registrar(paramsBase);
            obs.resolver(new Date());

            expect(() => obs.marcarEnAtencion(new Date())).toThrow(ErrorTransicionInvalida);
        });

        it('debe permitir anular una observación operable exigiendo motivo', () => {
            const obs = Observacion.registrar(paramsBase);
            obs.anular('Error involuntario en carga de punto', cuentaId, new Date('2026-11-20T13:00:00Z'));

            expect(obs.estado).toBe(EstadoObservacion.ANULADA);
            expect(obs.version).toBe(2);
            expect(obs.historialVersiones).toHaveLength(1);
            expect(obs.historialVersiones[0].motivoCambio).toBe('Error involuntario en carga de punto');
        });

        it('debe rechazar anular sin motivo válido (OBS-BR-024)', () => {
            const obs = Observacion.registrar(paramsBase);
            expect(() => obs.anular('', cuentaId, new Date())).toThrow(ErrorCorreccionInvalida);
        });
    });

    describe('Corrección trazable (OBS-BR-024)', () => {
        it('debe corregir campos conservando snapshot de la versión anterior en historial', () => {
            const obs = Observacion.registrar(paramsBase);
            const versionAnteriorNota = obs.nota;
            const fechaCorr = new Date('2026-11-20T14:00:00Z');

            obs.corregir({
                nota: 'Nota rectificada: caída de dos postes',
                urgencia: UrgenciaObservacion.CRITICA,
                motivo: 'Se constató que eran dos postes quebrados',
                actualizadoPorCuentaId: cuentaId,
                actualizadoEn: fechaCorr,
            });

            expect(obs.nota).toBe('Nota rectificada: caída de dos postes');
            expect(obs.urgencia).toBe(UrgenciaObservacion.CRITICA);
            expect(obs.version).toBe(2);
            expect(obs.historialVersiones).toHaveLength(1);
            expect(obs.historialVersiones[0].snapshot.nota).toBe(versionAnteriorNota);
            expect(obs.historialVersiones[0].motivoCambio).toBe('Se constató que eran dos postes quebrados');
        });
    });
});
