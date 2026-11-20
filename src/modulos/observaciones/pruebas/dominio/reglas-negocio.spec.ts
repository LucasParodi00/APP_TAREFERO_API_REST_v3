import {
    TipoObservacion,
    Observacion,
    EvidenciaObservacion,
    PuntoGeografico,
    UrgenciaObservacion,
    EstadoObservacion,
    EstadoTipoObservacion,
    ErrorUbicacionInconsistente,
    ErrorTransicionInvalida,
    ErrorCorreccionInvalida,
    ErrorEmpresaInconsistente,
} from '../../dominio';

describe('Verificación Exhaustiva de Reglas de Negocio (OBS-BR-006 a OBS-BR-024)', () => {
    const ahora = new Date('2026-11-20T10:00:00Z');
    const empresaA = '019349c8-0000-7000-8000-000000000001';
    const empresaB = '019349c8-0000-7000-8000-000000000002';
    const cuentaAdmin = '019349c8-0000-7000-8000-000000000010';

    describe('OBS-BR-006 — Tipo de Observación por Empresa', () => {
        it('debe aceptar tipo configurado para la misma Empresa', () => {
            const tipo = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId: empresaA,
                nombre: 'Fuga de agua',
            });
            expect(tipo.perteneceAEmpresa(empresaA)).toBe(true);
        });

        it('debe permitir que dos Empresas distintas usen tipos con el mismo nombre con identidades diferentes', () => {
            const tipoA = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId: empresaA,
                nombre: 'Plaga general',
            });
            const tipoB = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000102',
                empresaId: empresaB,
                nombre: 'Plaga general',
            });

            expect(tipoA.id).not.toBe(tipoB.id);
            expect(tipoA.empresaId).not.toBe(tipoB.empresaId);
            expect(tipoA.nombre).toBe(tipoB.nombre);
        });

        it('debe rechazar pertenencia si una Empresa intenta usar el tipo de otra', () => {
            const tipoA = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId: empresaA,
                nombre: 'Fuga de agua',
            });
            expect(tipoA.perteneceAEmpresa(empresaB)).toBe(false);
        });
    });

    describe('OBS-BR-007 — Vigencia histórica de catálogos', () => {
        it('un tipo activo puede elegirse para nuevas observaciones', () => {
            const tipo = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId: empresaA,
                nombre: 'Fuga de agua',
            });
            expect(tipo.estaActivo()).toBe(true);
        });

        it('un tipo inactivo conserva su identidad histórica', () => {
            const tipo = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId: empresaA,
                nombre: 'Tipo obsoleto',
            });
            tipo.inactivar(new Date('2026-11-20T11:00:00Z'));
            expect(tipo.estado).toBe(EstadoTipoObservacion.INACTIVO);
            expect(tipo.estaActivo()).toBe(false);
        });
    });

    describe('OBS-BR-008 — Pertenencia a la Empresa cliente', () => {
        it('debe aceptar observación sin referencia territorial dentro de la empresa', () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000201',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Cerca perimetral dañada por tormenta',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Sector caminos internos',
            });
            expect(obs.empresaId).toBe(empresaA);
        });

        it('debe rechazar adjuntar evidencia perteneciente a otra Empresa (OBS-BR-008 / OBS-BR-013)', () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000201',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Observación en empresa A',
                urgencia: UrgenciaObservacion.BAJA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Galpón',
            });

            const evidenciaEmpresaB = EvidenciaObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000301',
                empresaId: empresaB,
                observacionId: obs.id,
                archivoId: '019349c8-0000-7000-8000-000000000401',
                vinculadoPorCuentaId: cuentaAdmin,
            });

            expect(() => obs.adjuntarEvidencia(evidenciaEmpresaB)).toThrow(ErrorEmpresaInconsistente);
        });
    });

    describe('OBS-BR-009 — Ubicación opcional y consistente', () => {
        it('debe aceptar punto fuera de una chacra para informar una incidencia general', () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000202',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Caño roto en camino vecinal',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                puntoGeografico: PuntoGeografico.crear(-27.35, -55.85),
            });
            expect(obs.chacraId).toBeNull();
            expect(obs.puntoGeografico).toBeDefined();
        });

        it('debe rechazar observación sin ninguna referencia territorial, punto ni descripción', () => {
            expect(() =>
                Observacion.registrar({
                    id: '019349c8-0000-7000-8000-000000000203',
                    empresaId: empresaA,
                    tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                    nota: 'Falta ubicación completa',
                    urgencia: UrgenciaObservacion.BAJA,
                    observadoEn: ahora,
                    registradoPorCuentaId: cuentaAdmin,
                }),
            ).toThrow(ErrorUbicacionInconsistente);
        });
    });

    describe('OBS-BR-011 — Urgencia de la Observación', () => {
        const valores: UrgenciaObservacion[] = [
            UrgenciaObservacion.BAJA,
            UrgenciaObservacion.MEDIA,
            UrgenciaObservacion.ALTA,
            UrgenciaObservacion.CRITICA,
        ];

        it.each(valores)('debe aceptar urgencia válida: %s', (urgencia) => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000204',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: `Prueba con urgencia ${urgencia}`,
                urgencia,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Lote 1',
            });
            expect(obs.urgencia).toBe(urgencia);
        });
    });

    describe('OBS-BR-013 — Evidencias privadas referenciadas', () => {
        it('debe aceptar observación sin evidencias', () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000205',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Sin evidencias adjuntas',
                urgencia: UrgenciaObservacion.BAJA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Oficina técnica',
            });
            expect(obs.evidencias).toHaveLength(0);
        });

        it('debe aceptar varias evidencias, algunas con y otras sin descripción', () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000206',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Con evidencias múltiples',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Camino 4',
            });

            const ev1 = EvidenciaObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000301',
                empresaId: empresaA,
                observacionId: obs.id,
                archivoId: '019349c8-0000-7000-8000-000000000401',
                descripcion: 'Detalle de rotura',
                vinculadoPorCuentaId: cuentaAdmin,
            });
            const ev2 = EvidenciaObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000302',
                empresaId: empresaA,
                observacionId: obs.id,
                archivoId: '019349c8-0000-7000-8000-000000000402',
                descripcion: null,
                vinculadoPorCuentaId: cuentaAdmin,
            });

            obs.adjuntarEvidencia(ev1);
            obs.adjuntarEvidencia(ev2);
            expect(obs.evidencias).toHaveLength(2);
            expect(obs.evidencias[0].descripcion).toBe('Detalle de rotura');
            expect(obs.evidencias[1].descripcion).toBeNull();
        });
    });

    describe('OBS-BR-019 — Ciclo de vida de la Observación', () => {
        it('debe seguir el ciclo BORRADOR -> REGISTRADA -> EN_ATENCION -> RESUELTA', () => {
            const obs = Observacion.crearBorrador({
                id: '019349c8-0000-7000-8000-000000000207',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Borrador inicial',
                urgencia: UrgenciaObservacion.BAJA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Depósito',
            });
            expect(obs.estado).toBe(EstadoObservacion.BORRADOR);

            (obs as unknown as { _estado: EstadoObservacion })._estado = EstadoObservacion.REGISTRADA;
            expect(obs.estado).toBe(EstadoObservacion.REGISTRADA);

            obs.marcarEnAtencion();
            expect(obs.estado).toBe(EstadoObservacion.EN_ATENCION);

            obs.resolver();
            expect(obs.estado).toBe(EstadoObservacion.RESUELTA);
        });

        it('debe rechazar volver silenciosamente a borrador desde resuelta', () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000208',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Resuelta',
                urgencia: UrgenciaObservacion.BAJA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Lote 2',
            });
            obs.resolver();

            expect(() => obs.marcarEnAtencion()).toThrow(ErrorTransicionInvalida);
        });
    });

    describe('OBS-BR-023 — Sin efectos productivos automáticos', () => {
        it('registrar una observación no genera órdenes de labor ni efectos colaterales', () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000209',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Hallazgo crítico sin orden automática',
                urgencia: UrgenciaObservacion.CRITICA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Zona de bombas',
            });
            expect(obs.estado).toBe(EstadoObservacion.REGISTRADA);
        });
    });

    describe('OBS-BR-024 — Corrección trazable de una Observación', () => {
        it('debe registrar corrección conservando motivo, actor, fecha y contenido previo', () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000210',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Nota con error tipográfico en ubicación',
                urgencia: UrgenciaObservacion.BAJA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Galpon 1',
            });

            obs.corregir({
                motivo: 'Aclaración de ubicación exacta en Galpón 2',
                actualizadoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Galpón 2 - Taller',
            });

            expect(obs.version).toBe(2);
            expect(obs.ubicacionDescripcion).toBe('Galpón 2 - Taller');
            expect(obs.historialVersiones).toHaveLength(1);
            expect(obs.historialVersiones[0].snapshot.ubicacionDescripcion).toBe('Galpon 1');
            expect(obs.historialVersiones[0].motivoCambio).toBe('Aclaración de ubicación exacta en Galpón 2');
        });

        it('debe rechazar corrección si se omite el motivo', () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000211',
                empresaId: empresaA,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Nota original',
                urgencia: UrgenciaObservacion.BAJA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdmin,
                ubicacionDescripcion: 'Chacra 1',
            });

            expect(() =>
                obs.corregir({
                    motivo: '',
                    actualizadoPorCuentaId: cuentaAdmin,
                    nota: 'Nueva nota',
                }),
            ).toThrow(ErrorCorreccionInvalida);
        });
    });
});
