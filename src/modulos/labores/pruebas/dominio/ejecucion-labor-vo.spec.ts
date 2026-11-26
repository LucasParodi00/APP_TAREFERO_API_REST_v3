import {
    EstadoEjecucionLabor,
    TipoEventoEjecucion,
    EstadoConsumoLabor,
    EstadoVersionEjecucion,
} from '../../dominio/enumeraciones';
import { IntervaloTiempo } from '../../dominio/objetos-valor/intervalo-tiempo.vo';
import { PorcentajeOperativo } from '../../dominio/objetos-valor/porcentaje-operativo.vo';
import { CantidadIndividual } from '../../dominio/objetos-valor/cantidad-individual.vo';
import {
    ErrorIntervaloInvalido,
    ErrorPorcentajeInvalido,
    ErrorCantidadIndividualInvalida,
} from '../../dominio/errores/errores-labores';

describe('PLAN-LAB-0003 - T01: Enumeraciones y Value Objects de Ejecución (Dominio)', () => {
    describe('Enumeraciones', () => {
        it('debe definir correctamente los estados de ejecución', () => {
            expect(EstadoEjecucionLabor.EN_CURSO).toBe('EN_CURSO');
            expect(EstadoEjecucionLabor.PAUSADA).toBe('PAUSADA');
            expect(EstadoEjecucionLabor.FINALIZADA).toBe('FINALIZADA');
            expect(EstadoEjecucionLabor.CANCELADA).toBe('CANCELADA');
        });

        it('debe definir correctamente los eventos de ejecución', () => {
            expect(TipoEventoEjecucion.CREADA).toBe('CREADA');
            expect(TipoEventoEjecucion.INICIADA).toBe('INICIADA');
            expect(TipoEventoEjecucion.PAUSADA).toBe('PAUSADA');
            expect(TipoEventoEjecucion.REANUDADA).toBe('REANUDADA');
            expect(TipoEventoEjecucion.FINALIZADA).toBe('FINALIZADA');
            expect(TipoEventoEjecucion.CANCELADA).toBe('CANCELADA');
        });

        it('debe definir correctamente los estados de consumo', () => {
            expect(EstadoConsumoLabor.DECLARADO).toBe('DECLARADO');
            expect(EstadoConsumoLabor.CONFIRMADO).toBe('CONFIRMADO');
            expect(EstadoConsumoLabor.RECHAZADO).toBe('RECHAZADO');
        });

        it('debe definir correctamente los estados de versión de ejecución', () => {
            expect(EstadoVersionEjecucion.EN_PREPARACION).toBe('EN_PREPARACION');
            expect(EstadoVersionEjecucion.CONFIRMADA).toBe('CONFIRMADA');
            expect(EstadoVersionEjecucion.SUSTITUIDA).toBe('SUSTITUIDA');
            expect(EstadoVersionEjecucion.ANULADA).toBe('ANULADA');
        });
    });

    describe('IntervaloTiempo', () => {
        const t1 = new Date('2026-11-25T08:00:00Z');
        const t2 = new Date('2026-11-25T12:00:00Z');
        const t3 = new Date('2026-11-25T13:00:00Z');
        const t4 = new Date('2026-11-25T17:00:00Z');

        it('debe crear un intervalo válido y calcular su duración en horas', () => {
            const intervalo = new IntervaloTiempo(t1, t2);
            expect(intervalo.inicio).toEqual(t1);
            expect(intervalo.fin).toEqual(t2);
            expect(intervalo.duracionHoras()).toBe(4);
        });

        it('debe permitir intervalo abierto (sin fin)', () => {
            const intervalo = new IntervaloTiempo(t1);
            expect(intervalo.fin).toBeNull();
            expect(intervalo.duracionHoras()).toBeNull();
        });

        it('debe rechazar fin anterior a inicio', () => {
            expect(() => new IntervaloTiempo(t2, t1)).toThrow(ErrorIntervaloInvalido);
        });

        it('debe detectar superposición entre dos intervalos', () => {
            const int1 = new IntervaloTiempo(t1, t3);
            const int2 = new IntervaloTiempo(t2, t4);
            const int3 = new IntervaloTiempo(t3, t4);

            expect(int1.seSuperponeCon(int2)).toBe(true);
            expect(int2.seSuperponeCon(int1)).toBe(true);
            expect(int1.seSuperponeCon(int3)).toBe(false); // contacto en extremo no superpone
        });
    });

    describe('PorcentajeOperativo', () => {
        it('debe aceptar valores entre 0 y 100', () => {
            const p0 = new PorcentajeOperativo(0);
            const p50 = new PorcentajeOperativo(50);
            const p100 = new PorcentajeOperativo(100);

            expect(p0.valor).toBe(0);
            expect(p50.valor).toBe(50);
            expect(p100.valor).toBe(100);
        });

        it('debe rechazar valores negativos o mayores a 100', () => {
            expect(() => new PorcentajeOperativo(-1)).toThrow(ErrorPorcentajeInvalido);
            expect(() => new PorcentajeOperativo(100.01)).toThrow(ErrorPorcentajeInvalido);
            expect(() => new PorcentajeOperativo(NaN)).toThrow(ErrorPorcentajeInvalido);
        });
    });

    describe('CantidadIndividual', () => {
        const unidadId = '018f3a2b-8c6e-7000-8000-000000000001';

        it('debe crear una cantidad individual no negativa', () => {
            const cant = new CantidadIndividual(15.5, unidadId);
            expect(cant.cantidad).toBe(15.5);
            expect(cant.unidadId).toBe(unidadId);
        });

        it('debe permitir cantidad cero', () => {
            const cant = new CantidadIndividual(0);
            expect(cant.cantidad).toBe(0);
            expect(cant.unidadId).toBeNull();
        });

        it('debe rechazar cantidades negativas o NaN', () => {
            expect(() => new CantidadIndividual(-0.5)).toThrow(ErrorCantidadIndividualInvalida);
            expect(() => new CantidadIndividual(NaN)).toThrow(ErrorCantidadIndividualInvalida);
        });
    });
});
