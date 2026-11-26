import { FechaCivil } from '../../../../comun/dominio';
import {
    EstadoAsistencia,
    ResultadoAsistencia,
    ModalidadRemuneracion,
    TipoComponenteDevengo,
    EstadoDevengo,
} from '../../dominio/enumeraciones';
import { IntervaloHorario, MotivoCorreccionAsistencia, VigenciaTarifa, OrigenVersionado } from '../../dominio/objetos-valor';
import {
    ErrorIntervaloAsistenciaInvalido,
    ErrorMotivoCorreccionRequerido,
    ErrorVigenciaTarifaInvalida,
} from '../../dominio/errores';

describe('T01 — Dominio: Enumeraciones, Objetos de Valor y Errores de Asistencia y Remuneración', () => {
    describe('Enumeraciones', () => {
        it('debe contener los estados aprobados de asistencia', () => {
            expect(EstadoAsistencia.BORRADOR).toBe('BORRADOR');
            expect(EstadoAsistencia.CONFIRMADA).toBe('CONFIRMADA');
        });

        it('debe contener los resultados aprobados de asistencia', () => {
            expect(ResultadoAsistencia.PRESENTE).toBe('PRESENTE');
            expect(ResultadoAsistencia.AUSENTE).toBe('AUSENTE');
            expect(ResultadoAsistencia.AUSENCIA_JUSTIFICADA).toBe('AUSENCIA_JUSTIFICADA');
        });

        it('debe contener las modalidades de remuneración aprobadas', () => {
            expect(ModalidadRemuneracion.MENSUAL).toBe('MENSUAL');
            expect(ModalidadRemuneracion.JORNAL).toBe('JORNAL');
            expect(ModalidadRemuneracion.POR_HORA).toBe('POR_HORA');
            expect(ModalidadRemuneracion.POR_LABOR).toBe('POR_LABOR');
            expect(ModalidadRemuneracion.POR_PRODUCCION).toBe('POR_PRODUCCION');
            expect(ModalidadRemuneracion.MIXTA).toBe('MIXTA');
        });

        it('debe contener los tipos de componentes de devengo', () => {
            expect(TipoComponenteDevengo.MENSUAL).toBe('MENSUAL');
            expect(TipoComponenteDevengo.JORNAL).toBe('JORNAL');
            expect(TipoComponenteDevengo.POR_HORA).toBe('POR_HORA');
            expect(TipoComponenteDevengo.POR_LABOR).toBe('POR_LABOR');
            expect(TipoComponenteDevengo.POR_PRODUCCION).toBe('POR_PRODUCCION');
        });

        it('debe contener el estado inmutable de devengo', () => {
            expect(EstadoDevengo.CONFIRMADO).toBe('CONFIRMADO');
        });
    });

    describe('IntervaloHorario VO (PER-BR-016, PER-BR-017)', () => {
        it('debe crear un intervalo válido y calcular su duración en minutos y horas decimales', () => {
            const intervalo = IntervaloHorario.crear('08:00', '12:30');
            expect(intervalo.ingreso).toBe('08:00');
            expect(intervalo.egreso).toBe('12:30');
            expect(intervalo.duracionMinutos()).toBe(270);
            expect(intervalo.duracionHoras()).toBe(4.5);
        });

        it('debe rechazar formatos de hora inválidos', () => {
            expect(() => IntervaloHorario.crear('8:00', '12:00')).toThrow(ErrorIntervaloAsistenciaInvalido);
            expect(() => IntervaloHorario.crear('08:60', '12:00')).toThrow(ErrorIntervaloAsistenciaInvalido);
            expect(() => IntervaloHorario.crear('25:00', '12:00')).toThrow(ErrorIntervaloAsistenciaInvalido);
        });

        it('debe rechazar si egreso no es estrictamente posterior a ingreso (PER-BR-017)', () => {
            expect(() => IntervaloHorario.crear('12:00', '12:00')).toThrow(ErrorIntervaloAsistenciaInvalido);
            expect(() => IntervaloHorario.crear('13:00', '12:00')).toThrow(ErrorIntervaloAsistenciaInvalido);
        });

        it('debe detectar superposición entre intervalos (PER-BR-018)', () => {
            const int1 = IntervaloHorario.crear('08:00', '12:00');
            const int2 = IntervaloHorario.crear('11:30', '15:00');
            const int3 = IntervaloHorario.crear('12:00', '16:00'); // Toca borde, no superpone

            expect(int1.seSuperponeCon(int2)).toBe(true);
            expect(int1.seSuperponeCon(int3)).toBe(false);
        });
    });

    describe('MotivoCorreccionAsistencia VO (PER-BR-020)', () => {
        it('debe aceptar motivos válidos hasta 1000 caracteres', () => {
            const motivo = MotivoCorreccionAsistencia.crear('Error de tipeo en horario de ingreso');
            expect(motivo.valor).toBe('Error de tipeo en horario de ingreso');
        });

        it('debe rechazar motivos vacíos o superiores a 1000 caracteres', () => {
            expect(() => MotivoCorreccionAsistencia.crear('')).toThrow(ErrorMotivoCorreccionRequerido);
            expect(() => MotivoCorreccionAsistencia.crear('   ')).toThrow(ErrorMotivoCorreccionRequerido);
            expect(() => MotivoCorreccionAsistencia.crear('a'.repeat(1001))).toThrow(ErrorMotivoCorreccionRequerido);
        });
    });

    describe('VigenciaTarifa VO (PER-BR-024, PER-BR-025)', () => {
        it('debe aceptar vigencia abierta o cerrada válida', () => {
            const vigenciaAbierta = VigenciaTarifa.crear(new FechaCivil('2025-01-01'));
            expect(vigenciaAbierta.estaVigenteEn(new FechaCivil('2025-06-01'))).toBe(true);

            const vigenciaCerrada = VigenciaTarifa.crear(new FechaCivil('2025-01-01'), new FechaCivil('2025-12-31'));
            expect(vigenciaCerrada.estaVigenteEn(new FechaCivil('2025-06-01'))).toBe(true);
            expect(vigenciaCerrada.estaVigenteEn(new FechaCivil('2026-01-01'))).toBe(false);
        });

        it('debe rechazar vigencia si fecha hasta es anterior a fecha desde', () => {
            expect(() => VigenciaTarifa.crear(new FechaCivil('2025-06-01'), new FechaCivil('2025-01-01'))).toThrow(
                ErrorVigenciaTarifaInvalida,
            );
        });
    });

    describe('OrigenVersionado VO (PER-Q-045, PER-Q-049)', () => {
        it('debe almacenar origen estructurado inmutable', () => {
            const origen = OrigenVersionado.crear({
                modulo: 'LAB',
                tipoHecho: 'PARTE_DIARIO',
                idHecho: '018f2d5c-9c76-7889-b88d-71b34fa36501',
                versionHecho: 1,
            });

            expect(origen.modulo).toBe('LAB');
            expect(origen.tipoHecho).toBe('PARTE_DIARIO');
            expect(origen.idHecho).toBe('018f2d5c-9c76-7889-b88d-71b34fa36501');
            expect(origen.versionHecho).toBe(1);
        });
    });
});
