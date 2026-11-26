import { EstadoOrdenLabor, PrioridadOrdenLabor, TipoEvidenciaLabor, TipoAsignacionOrden } from '../../dominio/enumeraciones';
import { MotivoCancelacion } from '../../dominio/objetos-valor/motivo-cancelacion.vo';
import { AlcanceCuantificado } from '../../dominio/objetos-valor/alcance-cuantificado.vo';
import { ErrorCancelacionInvalida, ErrorSuperficieInvalida } from '../../dominio/errores/errores-labores';

describe('PLAN-LAB-0002 - T01: Enumeraciones y Value Objects de Orden de Labor (Dominio)', () => {
    describe('Enumeraciones', () => {
        it('debe definir los estados correctos de Orden de Labor', () => {
            expect(EstadoOrdenLabor.BORRADOR).toBe('BORRADOR');
            expect(EstadoOrdenLabor.PLANIFICADA).toBe('PLANIFICADA');
            expect(EstadoOrdenLabor.COMPLETADA).toBe('COMPLETADA');
            expect(EstadoOrdenLabor.CANCELADA).toBe('CANCELADA');
        });

        it('debe definir las prioridades de Orden de Labor', () => {
            expect(PrioridadOrdenLabor.BAJA).toBe('BAJA');
            expect(PrioridadOrdenLabor.MEDIA).toBe('MEDIA');
            expect(PrioridadOrdenLabor.ALTA).toBe('ALTA');
            expect(PrioridadOrdenLabor.URGENTE).toBe('URGENTE');
        });

        it('debe definir tipos de evidencia y asignación', () => {
            expect(TipoEvidenciaLabor.FOTO).toBe('FOTO');
            expect(TipoAsignacionOrden.EMPLEADO).toBe('EMPLEADO');
            expect(TipoAsignacionOrden.CUADRILLA).toBe('CUADRILLA');
        });
    });

    describe('MotivoCancelacion (LAB-BR-009)', () => {
        it('debe crear un motivo de cancelación válido normalizando espacios', () => {
            const vo = new MotivoCancelacion('  Lluvias torrenciales impidieron la labor  ');
            expect(vo.valor).toBe('Lluvias torrenciales impidieron la labor');
        });

        it('debe rechazar un motivo vacío o solo espacios con ErrorCancelacionInvalida', () => {
            expect(() => new MotivoCancelacion('')).toThrow(ErrorCancelacionInvalida);
            expect(() => new MotivoCancelacion('   ')).toThrow(ErrorCancelacionInvalida);
        });

        it('debe rechazar un motivo que supere 500 caracteres', () => {
            const largo = 'M'.repeat(501);
            expect(() => new MotivoCancelacion(largo)).toThrow(ErrorCancelacionInvalida);
        });
    });

    describe('AlcanceCuantificado', () => {
        it('debe crear un alcance cuantificado válido', () => {
            const vo = new AlcanceCuantificado({
                cantidad: 150,
                unidadId: '01a20d79-0207-729e-9f81-07f37fbd54bd',
                superficieEstimadaHectareas: 2.5,
            });

            expect(vo.cantidad).toBe(150);
            expect(vo.superficieEstimadaHectareas).toBe(2.5);
        });

        it('debe rechazar superficie menor o igual a cero con ErrorSuperficieInvalida', () => {
            expect(
                () =>
                    new AlcanceCuantificado({
                        superficieEstimadaHectareas: 0,
                    }),
            ).toThrow(ErrorSuperficieInvalida);

            expect(
                () =>
                    new AlcanceCuantificado({
                        superficieEstimadaHectareas: -1.5,
                    }),
            ).toThrow(ErrorSuperficieInvalida);
        });
    });
});
