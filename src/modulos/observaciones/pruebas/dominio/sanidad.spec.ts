import {
    ProblemaSanitario,
    DetalleSanitario,
    SeguimientoSanitario,
    Observacion,
    PuntoGeografico,
    EstadoTipoObservacion,
    SeveridadSanitaria,
    NivelCertezaSanitaria,
    EvolucionSanitaria,
    EstadoObservacion,
    UrgenciaObservacion,
    ErrorProblemaSanitarioInvalido,
    ErrorCatalogoInactivo,
    ErrorSeveridadInvalida,
    ErrorCertezaSanitariaInvalida,
    ErrorConfirmacionSanitariaNoAutorizada,
    ErrorSeguimientoSanitarioInvalido,
    ErrorImplantacionRequerida,
    ErrorVersionConflicto,
    ErrorTransicionInvalida,
} from '../../dominio';

describe('Dominio Sanidad y Ciclo de Vida (T02, T03)', () => {
    const empresaId = '018f3b20-1111-7000-8000-000000000001';
    const cultivoYerbaMate = '018f3b20-1111-7000-8000-000000000010';
    const cultivoCitrus = '018f3b20-1111-7000-8000-000000000020';
    const cuentaAdminId = '018f3b20-1111-7000-8000-000000000099';

    describe('ProblemaSanitario', () => {
        it('debe crear un problema sanitario activo con sus cultivos aplicables', () => {
            const problema = ProblemaSanitario.crear({
                id: '018f3b20-1111-7000-8000-000000000101',
                empresaId,
                nombre: 'Rulo de la Yerba Mate (Gyropsylla spegazziniana)',
                descripcion: 'Plaga característica que provoca deformación foliar',
                cultivoIds: [cultivoYerbaMate],
            });

            expect(problema.nombre).toBe('Rulo de la Yerba Mate (Gyropsylla spegazziniana)');
            expect(problema.estado).toBe(EstadoTipoObservacion.ACTIVO);
            expect(problema.esActivo()).toBe(true);
            expect(problema.aplicaACultivo(cultivoYerbaMate)).toBe(true);
            expect(problema.aplicaACultivo(cultivoCitrus)).toBe(false);
        });

        it('debe rechazar la creación si falta el nombre o los cultivos', () => {
            expect(() => {
                ProblemaSanitario.crear({
                    id: '018f3b20-1111-7000-8000-000000000102',
                    empresaId,
                    nombre: '',
                    cultivoIds: [cultivoYerbaMate],
                });
            }).toThrow(ErrorProblemaSanitarioInvalido);

            expect(() => {
                ProblemaSanitario.crear({
                    id: '018f3b20-1111-7000-8000-000000000103',
                    empresaId,
                    nombre: 'Mal de la tela',
                    cultivoIds: [],
                });
            }).toThrow(ErrorProblemaSanitarioInvalido);
        });

        it('debe modificar e inactivar el problema sanitario correctamente', () => {
            const problema = ProblemaSanitario.crear({
                id: '018f3b20-1111-7000-8000-000000000104',
                empresaId,
                nombre: 'Taladro de la yerba',
                cultivoIds: [cultivoYerbaMate],
            });

            problema.modificar(
                'Taladro grande de la yerba mate',
                'Nueva descripción',
                [cultivoYerbaMate, cultivoCitrus],
                new Date(),
            );
            expect(problema.nombre).toBe('Taladro grande de la yerba mate');
            expect(problema.aplicaACultivo(cultivoCitrus)).toBe(true);

            problema.inactivar(new Date());
            expect(problema.esActivo()).toBe(false);
            expect(() => problema.validarAptoParaUso()).toThrow(ErrorCatalogoInactivo);
        });

        it('debe rechazar validación si el problema no aplica al cultivo indicado (OBS-BR-014)', () => {
            const problema = ProblemaSanitario.crear({
                id: '018f3b20-1111-7000-8000-000000000105',
                empresaId,
                nombre: 'Cancrosis de los cítricos',
                cultivoIds: [cultivoCitrus],
            });

            expect(() => problema.validarAptoParaUso(cultivoYerbaMate)).toThrow(ErrorProblemaSanitarioInvalido);
        });
    });

    describe('DetalleSanitario', () => {
        it('debe registrar un detalle sanitario válido con causa sospechada', () => {
            const detalle = DetalleSanitario.crear({
                sintomas: 'Hojas enrolladas y presencia de ninfas',
                problemaSanitarioId: '018f3b20-1111-7000-8000-000000000101',
                severidad: SeveridadSanitaria.MODERADA,
                nivelCerteza: NivelCertezaSanitaria.CAUSA_SOSPECHADA,
                porcentajeAfectado: 15.5,
            });

            expect(detalle.sintomas).toBe('Hojas enrolladas y presencia de ninfas');
            expect(detalle.severidad).toBe(SeveridadSanitaria.MODERADA);
            expect(detalle.nivelCerteza).toBe(NivelCertezaSanitaria.CAUSA_SOSPECHADA);
            expect(detalle.porcentajeAfectado).toBe(15.5);
            expect(detalle.esCausaConfirmada()).toBe(false);
        });

        it('debe registrar una causa confirmada cuando se provee el actor autorizado (OBS-BR-017)', () => {
            const detalle = DetalleSanitario.crear({
                sintomas: 'Hojas enrolladas confirmadas por análisis',
                problemaSanitarioId: '018f3b20-1111-7000-8000-000000000101',
                severidad: SeveridadSanitaria.GRAVE,
                nivelCerteza: NivelCertezaSanitaria.CAUSA_CONFIRMADA,
                confirmadoPorCuentaId: cuentaAdminId,
            });

            expect(detalle.esCausaConfirmada()).toBe(true);
            expect(detalle.confirmadoPorCuentaId).toBe(cuentaAdminId);
            expect(detalle.confirmadoEn).toBeInstanceOf(Date);
        });

        it('debe rechazar causa confirmada sin identificar al autor (OBS-BR-017)', () => {
            expect(() => {
                DetalleSanitario.crear({
                    sintomas: 'Presencia masiva de esporas',
                    nivelCerteza: NivelCertezaSanitaria.CAUSA_CONFIRMADA,
                });
            }).toThrow(ErrorConfirmacionSanitariaNoAutorizada);
        });

        it('debe rechazar severidad o certeza inválidas', () => {
            expect(() => {
                DetalleSanitario.crear({
                    sintomas: 'Hojas secas',
                    severidad: 'EXTREMA' as any,
                    nivelCerteza: NivelCertezaSanitaria.SOLO_HALLAZGO,
                });
            }).toThrow(ErrorSeveridadInvalida);

            expect(() => {
                DetalleSanitario.crear({
                    sintomas: 'Hojas secas',
                    nivelCerteza: 'INVENTADA' as any,
                });
            }).toThrow(ErrorCertezaSanitariaInvalida);
        });
    });

    describe('SeguimientoSanitario', () => {
        it('debe crear un seguimiento sanitario válido', () => {
            const seguimiento = SeguimientoSanitario.crear({
                id: '018f3b20-1111-7000-8000-000000000201',
                observacionId: '018f3b20-1111-7000-8000-000000000301',
                evaluacion: 'Se observa menor cantidad de hojas afectadas tras el control',
                evolucion: EvolucionSanitaria.FAVORABLE,
                registradoPorCuentaId: cuentaAdminId,
                archivoIds: ['018f3b20-1111-7000-8000-000000000999'],
            });

            expect(seguimiento.evaluacion).toBe('Se observa menor cantidad de hojas afectadas tras el control');
            expect(seguimiento.evolucion).toBe(EvolucionSanitaria.FAVORABLE);
            expect(seguimiento.archivoIds).toHaveLength(1);
        });

        it('debe rechazar seguimiento con evaluación vacía', () => {
            expect(() => {
                SeguimientoSanitario.crear({
                    id: '018f3b20-1111-7000-8000-000000000202',
                    observacionId: '018f3b20-1111-7000-8000-000000000301',
                    evaluacion: '',
                    evolucion: EvolucionSanitaria.ESTABLE,
                    registradoPorCuentaId: cuentaAdminId,
                });
            }).toThrow(ErrorSeguimientoSanitarioInvalido);
        });
    });

    describe('Observacion ampliada (Ciclo de Vida y Sanidad)', () => {
        const idObs = '018f3b20-1111-7000-8000-000000000301';
        const tipoId = '018f3b20-1111-7000-8000-000000000401';
        const implantacionId = '018f3b20-1111-7000-8000-000000000501';

        it('debe rechazar incorporar detalle sanitario si la observación no tiene implantación (OBS-BR-012)', () => {
            const obs = Observacion.registrar({
                id: idObs,
                empresaId,
                tipoObservacionId: tipoId,
                nota: 'Observación general en camino',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: new Date(),
                registradoPorCuentaId: cuentaAdminId,
                ubicacionDescripcion: 'Camino vecinal',
            });

            const detalle = DetalleSanitario.crear({
                sintomas: 'Manchas foliares',
                nivelCerteza: NivelCertezaSanitaria.SOLO_HALLAZGO,
            });

            expect(() => obs.incorporarDetalleSanitario(detalle)).toThrow(ErrorImplantacionRequerida);
        });

        it('debe incorporar detalle sanitario sobre observación con implantación', () => {
            const obs = Observacion.registrar({
                id: idObs,
                empresaId,
                tipoObservacionId: tipoId,
                nota: 'Observación en lote 1',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date(),
                registradoPorCuentaId: cuentaAdminId,
                implantacionId,
            });

            const detalle = DetalleSanitario.crear({
                sintomas: 'Defoliación parcial en brotes nuevos',
                severidad: SeveridadSanitaria.MODERADA,
                nivelCerteza: NivelCertezaSanitaria.CAUSA_SOSPECHADA,
            });

            obs.incorporarDetalleSanitario(detalle);
            expect(obs.detalleSanitario).not.toBeNull();
            expect(obs.detalleSanitario?.sintomas).toBe('Defoliación parcial en brotes nuevos');
        });

        it('debe agregar seguimiento sanitario conservando el hallazgo original (OBS-BR-018)', () => {
            const obs = Observacion.registrar({
                id: idObs,
                empresaId,
                tipoObservacionId: tipoId,
                nota: 'Observación en lote 1',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date(),
                registradoPorCuentaId: cuentaAdminId,
                implantacionId,
            });

            const detalle = DetalleSanitario.crear({
                sintomas: 'Defoliación parcial',
                nivelCerteza: NivelCertezaSanitaria.SOLO_HALLAZGO,
            });
            obs.incorporarDetalleSanitario(detalle);

            const seguimiento = SeguimientoSanitario.crear({
                id: '018f3b20-1111-7000-8000-000000000601',
                observacionId: idObs,
                evaluacion: 'Brotación recuperada tras lluvia',
                evolucion: EvolucionSanitaria.FAVORABLE,
                registradoPorCuentaId: cuentaAdminId,
            });

            obs.agregarSeguimientoSanitario(seguimiento);

            expect(obs.seguimientos).toHaveLength(1);
            expect(obs.seguimientos[0].evaluacion).toBe('Brotación recuperada tras lluvia');
            // El hallazgo original se conserva intacto
            expect(obs.detalleSanitario?.sintomas).toBe('Defoliación parcial');
        });

        it('debe pasar a EN_ATENCION y ser idempotente para múltiples órdenes (OBS-BR-020)', () => {
            const obs = Observacion.registrar({
                id: idObs,
                empresaId,
                tipoObservacionId: tipoId,
                nota: 'Cerca perimetral rota',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date(),
                registradoPorCuentaId: cuentaAdminId,
                ubicacionDescripcion: 'Lado este',
            });

            expect(obs.estado).toBe(EstadoObservacion.REGISTRADA);
            obs.marcarEnAtencion();
            expect(obs.estado).toBe(EstadoObservacion.EN_ATENCION);

            // Segunda labor originada: no debe arrojar excepción
            obs.marcarEnAtencion();
            expect(obs.estado).toBe(EstadoObservacion.EN_ATENCION);
        });

        it('debe resolver la observación auditando motivo y versionando (OBS-BR-022, OBS-BR-024)', () => {
            const obs = Observacion.registrar({
                id: idObs,
                empresaId,
                tipoObservacionId: tipoId,
                nota: 'Maleza excesiva en callejón',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: new Date(),
                registradoPorCuentaId: cuentaAdminId,
                ubicacionDescripcion: 'Callejón central',
            });

            obs.marcarEnAtencion();
            expect(obs.version).toBe(1);

            obs.resolver({
                motivo: 'Labor de macheteado concluida y verificada a campo',
                actorId: cuentaAdminId,
                versionEsperada: 1,
            });

            expect(obs.estado).toBe(EstadoObservacion.RESUELTA);
            expect(obs.version).toBe(2);
            expect(obs.motivoResolucion).toBe('Labor de macheteado concluida y verificada a campo');
            expect(obs.historialVersiones).toHaveLength(1);
            expect(obs.historialVersiones[0].motivoCambio).toBe('Labor de macheteado concluida y verificada a campo');
        });

        it('debe rechazar resolver con conflicto de versión', () => {
            const obs = Observacion.registrar({
                id: idObs,
                empresaId,
                tipoObservacionId: tipoId,
                nota: 'Nota',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: new Date(),
                registradoPorCuentaId: cuentaAdminId,
                ubicacionDescripcion: 'Ubicacion',
            });

            expect(() => {
                obs.resolver({
                    motivo: 'Motivo válido de resolución',
                    actorId: cuentaAdminId,
                    versionEsperada: 99,
                });
            }).toThrow(ErrorVersionConflicto);
        });
    });
});
