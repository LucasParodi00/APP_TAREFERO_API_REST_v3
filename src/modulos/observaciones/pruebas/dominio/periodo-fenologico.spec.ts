import { PeriodoFenologico } from '../../dominio/agregados/periodo-fenologico';
import { EvaluacionFenologica } from '../../dominio/enumeraciones';
import {
    ErrorEvaluacionFenologicaInvalida,
    ErrorTransicionFenologicaNoCronologica,
    ErrorCorreccionFenologicaInvalida,
    ErrorTransicionInvalida,
    ErrorVersionConflicto,
} from '../../dominio/errores/errores-observaciones';

describe('Agregado PeriodoFenologico', () => {
    const id = '018f3b20-1111-7000-8000-000000000001';
    const empresaId = '018f3b20-1111-7000-8000-000000000002';
    const implantacionId = '018f3b20-1111-7000-8000-000000000003';
    const estadoFenologicoId = '018f3b20-1111-7000-8000-000000000004';

    describe('iniciar', () => {
        it('debe iniciar un período fenológico vigente con versión 1', () => {
            const periodo = PeriodoFenologico.iniciar({
                id,
                empresaId,
                implantacionId,
                estadoFenologicoId,
                fechaInicio: '2026-08-01',
                nota: 'Inicio de brotación',
                evaluacion: EvaluacionFenologica.BUENA,
            });

            expect(periodo.id).toBe(id);
            expect(periodo.empresaId).toBe(empresaId);
            expect(periodo.implantacionId).toBe(implantacionId);
            expect(periodo.estadoFenologicoId).toBe(estadoFenologicoId);
            expect(periodo.fechaInicio).toBe('2026-08-01');
            expect(periodo.fechaFin).toBeNull();
            expect(periodo.esVigente()).toBe(true);
            expect(periodo.version).toBe(1);
            expect(periodo.evaluacion).toBe(EvaluacionFenologica.BUENA);
            expect(periodo.nota).toBe('Inicio de brotación');
            expect(periodo.historialCorrecciones).toHaveLength(0);
        });

        it('debe iniciar correctamente sin nota ni evaluación opcionales', () => {
            const periodo = PeriodoFenologico.iniciar({
                id,
                empresaId,
                implantacionId,
                estadoFenologicoId,
                fechaInicio: '2026-08-01',
            });

            expect(periodo.nota).toBeNull();
            expect(periodo.evaluacion).toBeNull();
            expect(periodo.esVigente()).toBe(true);
        });

        it('debe rechazar una evaluación fuera de la escala con OBS_EVALUACION_FENOLOGICA_INVALIDA', () => {
            expect(() => {
                PeriodoFenologico.iniciar({
                    id,
                    empresaId,
                    implantacionId,
                    estadoFenologicoId,
                    fechaInicio: '2026-08-01',
                    evaluacion: 'REGULAR' as any,
                });
            }).toThrow(ErrorEvaluacionFenologicaInvalida);
        });

        it('debe rechazar si falta la fecha de inicio o el estado', () => {
            expect(() => {
                PeriodoFenologico.iniciar({
                    id,
                    empresaId,
                    implantacionId,
                    estadoFenologicoId: '',
                    fechaInicio: '2026-08-01',
                });
            }).toThrow(ErrorCorreccionFenologicaInvalida);

            expect(() => {
                PeriodoFenologico.iniciar({
                    id,
                    empresaId,
                    implantacionId,
                    estadoFenologicoId,
                    fechaInicio: '   ',
                });
            }).toThrow(ErrorCorreccionFenologicaInvalida);
        });
    });

    describe('finalizar', () => {
        it('debe finalizar el período vigente si la fecha de fin es posterior o igual a la de inicio', () => {
            const periodo = PeriodoFenologico.iniciar({
                id,
                empresaId,
                implantacionId,
                estadoFenologicoId,
                fechaInicio: '2026-08-01',
            });

            const momento = new Date();
            periodo.finalizar('2026-08-15', momento);

            expect(periodo.esVigente()).toBe(false);
            expect(periodo.fechaFin).toBe('2026-08-15');
            expect(periodo.actualizadoEn).toBe(momento);
        });

        it('debe rechazar finalizar si la fecha de fin es anterior a la fecha de inicio con OBS_TRANSICION_FENOLOGICA_NO_CRONOLOGICA', () => {
            const periodo = PeriodoFenologico.iniciar({
                id,
                empresaId,
                implantacionId,
                estadoFenologicoId,
                fechaInicio: '2026-08-10',
            });

            expect(() => {
                periodo.finalizar('2026-08-09', new Date());
            }).toThrow(ErrorTransicionFenologicaNoCronologica);
        });

        it('debe rechazar finalizar un período que ya no está vigente', () => {
            const periodo = PeriodoFenologico.iniciar({
                id,
                empresaId,
                implantacionId,
                estadoFenologicoId,
                fechaInicio: '2026-08-01',
            });
            periodo.finalizar('2026-08-15', new Date());

            expect(() => {
                periodo.finalizar('2026-08-20', new Date());
            }).toThrow(ErrorTransicionInvalida);
        });
    });

    describe('corregir', () => {
        it('debe corregir versionando el período y conservando la versión previa inmutable', () => {
            const periodo = PeriodoFenologico.iniciar({
                id,
                empresaId,
                implantacionId,
                estadoFenologicoId,
                fechaInicio: '2026-08-01',
                nota: 'Nota original',
                evaluacion: EvaluacionFenologica.ESPERADA,
            });

            const momentoCorreccion = new Date('2026-08-05T10:00:00Z');
            const nuevoEstadoId = '018f3b20-1111-7000-8000-000000000099';

            periodo.corregir({
                estadoFenologicoId: nuevoEstadoId,
                fechaInicio: '2026-08-02',
                nota: 'Nota corregida',
                evaluacion: EvaluacionFenologica.BUENA,
                motivo: 'Ajuste de fecha por verificación a campo',
                modificadoPorCuentaId: '018f3b20-1111-7000-8000-000000000055',
                versionEsperada: 1,
                momento: momentoCorreccion,
            });

            expect(periodo.version).toBe(2);
            expect(periodo.fechaInicio).toBe('2026-08-02');
            expect(periodo.estadoFenologicoId).toBe(nuevoEstadoId);
            expect(periodo.nota).toBe('Nota corregida');
            expect(periodo.evaluacion).toBe(EvaluacionFenologica.BUENA);

            expect(periodo.historialCorrecciones).toHaveLength(1);
            const correccion = periodo.historialCorrecciones[0];
            expect(correccion.versionAnterior).toBe(1);
            expect(correccion.motivoCambio).toBe('Ajuste de fecha por verificación a campo');
            expect(correccion.modificadoPorCuentaId).toBe('018f3b20-1111-7000-8000-000000000055');
            expect(correccion.snapshot.fechaInicio).toBe('2026-08-01');
            expect(correccion.snapshot.estadoFenologicoId).toBe(estadoFenologicoId);
        });

        it('debe rechazar corrección sin motivo o motivo demasiado corto', () => {
            const periodo = PeriodoFenologico.iniciar({
                id,
                empresaId,
                implantacionId,
                estadoFenologicoId,
                fechaInicio: '2026-08-01',
            });

            expect(() => {
                periodo.corregir({
                    motivo: 'abc',
                    modificadoPorCuentaId: 'user-1',
                    versionEsperada: 1,
                    momento: new Date(),
                });
            }).toThrow(ErrorCorreccionFenologicaInvalida);
        });

        it('debe rechazar corrección si la versión esperada no coincide (concurrencia optimista)', () => {
            const periodo = PeriodoFenologico.iniciar({
                id,
                empresaId,
                implantacionId,
                estadoFenologicoId,
                fechaInicio: '2026-08-01',
            });

            expect(() => {
                periodo.corregir({
                    motivo: 'Motivo válido de corrección',
                    modificadoPorCuentaId: 'user-1',
                    versionEsperada: 99,
                    momento: new Date(),
                });
            }).toThrow(ErrorVersionConflicto);
        });

        it('debe rechazar corrección si fechaFin queda anterior a fechaInicio', () => {
            const periodo = PeriodoFenologico.iniciar({
                id,
                empresaId,
                implantacionId,
                estadoFenologicoId,
                fechaInicio: '2026-08-01',
            });

            expect(() => {
                periodo.corregir({
                    fechaInicio: '2026-08-10',
                    fechaFin: '2026-08-05',
                    motivo: 'Motivo válido de corrección',
                    modificadoPorCuentaId: 'user-1',
                    versionEsperada: 1,
                    momento: new Date(),
                });
            }).toThrow(ErrorCorreccionFenologicaInvalida);
        });
    });
});
