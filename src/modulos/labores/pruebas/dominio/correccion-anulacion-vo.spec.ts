import { MotivoCorreccion } from '../../dominio/objetos-valor/motivo-correccion.vo';
import { MotivoAnulacion } from '../../dominio/objetos-valor/motivo-anulacion.vo';
import { ErrorCorreccionInvalida, ErrorAnulacionInvalida } from '../../dominio/errores/errores-labores';

describe('T01 - Value Objects de Corrección y Anulación (PLAN-LAB-0004)', () => {
    describe('MotivoCorreccion', () => {
        it('debe crear un motivo de corrección válido', () => {
            const vo = new MotivoCorreccion('Ajuste de horas de tractorista');
            expect(vo.valor).toBe('Ajuste de horas de tractorista');
            expect(vo.toString()).toBe('Ajuste de horas de tractorista');
        });

        it('debe rechazar motivo vacío o espacios', () => {
            expect(() => new MotivoCorreccion('')).toThrow(ErrorCorreccionInvalida);
            expect(() => new MotivoCorreccion('   ')).toThrow(ErrorCorreccionInvalida);
        });

        it('debe rechazar motivo que exceda 500 caracteres', () => {
            const largo = 'a'.repeat(501);
            expect(() => new MotivoCorreccion(largo)).toThrow(ErrorCorreccionInvalida);
        });
    });

    describe('MotivoAnulacion', () => {
        it('debe crear un motivo de anulación válido', () => {
            const vo = new MotivoAnulacion('Duplicación por error de carga');
            expect(vo.valor).toBe('Duplicación por error de carga');
            expect(vo.toString()).toBe('Duplicación por error de carga');
        });

        it('debe rechazar motivo de anulación vacío', () => {
            expect(() => new MotivoAnulacion('')).toThrow(ErrorAnulacionInvalida);
            expect(() => new MotivoAnulacion('   ')).toThrow(ErrorAnulacionInvalida);
        });

        it('debe rechazar motivo que exceda 500 caracteres', () => {
            const largo = 'x'.repeat(501);
            expect(() => new MotivoAnulacion(largo)).toThrow(ErrorAnulacionInvalida);
        });
    });
});
