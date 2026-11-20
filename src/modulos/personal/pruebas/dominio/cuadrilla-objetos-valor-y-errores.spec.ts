import { EstadoCuadrilla } from '../../dominio/enumeraciones/estado-cuadrilla.enum';
import { CodigoCuadrilla } from '../../dominio/objetos-valor/codigo-cuadrilla.vo';
import { NombreCuadrilla } from '../../dominio/objetos-valor/nombre-cuadrilla.vo';
import {
    ErrorCodigoCuadrillaInvalido,
    ErrorCodigosCuadrillaAgotados,
    ErrorTransicionCuadrillaInvalida,
    ErrorCapatazNoResponsable,
    ErrorTerritorioCuadrillaNoPermitido,
    ErrorMembresiaCuadrillaInvalida,
    ErrorMembresiaSuperpuesta,
    ErrorLiderInvalido,
    ErrorCuadrillaNoEncontrada,
} from '../../dominio/errores';

describe('T01 — Dominio: Estados, Código, Nombre y Errores de Cuadrilla (PER-BR-009, PER-BR-010)', () => {
    describe('EstadoCuadrilla', () => {
        it('debe definir los estados ACTIVA e INACTIVA', () => {
            expect(EstadoCuadrilla.ACTIVA).toBe('ACTIVA');
            expect(EstadoCuadrilla.INACTIVA).toBe('INACTIVA');
        });
    });

    describe('CodigoCuadrilla (PER-BR-009)', () => {
        it('debe crear un código válido entre A01 y Z99', () => {
            const cod1 = CodigoCuadrilla.crear('A01');
            expect(cod1.valor).toBe('A01');

            const cod2 = CodigoCuadrilla.crear('B99');
            expect(cod2.valor).toBe('B99');

            const cod3 = CodigoCuadrilla.crear('Z99');
            expect(cod3.valor).toBe('Z99');
        });

        it('debe normalizar a mayúsculas y trim', () => {
            const cod = CodigoCuadrilla.crear('  c05  ');
            expect(cod.valor).toBe('C05');
        });

        it('debe rechazar formatos inválidos con ErrorCodigoCuadrillaInvalido', () => {
            expect(() => CodigoCuadrilla.crear('')).toThrow(ErrorCodigoCuadrillaInvalido);
            expect(() => CodigoCuadrilla.crear('A00')).toThrow(ErrorCodigoCuadrillaInvalido);
            expect(() => CodigoCuadrilla.crear('Z00')).toThrow(ErrorCodigoCuadrillaInvalido);
            expect(() => CodigoCuadrilla.crear('AA1')).toThrow(ErrorCodigoCuadrillaInvalido);
            expect(() => CodigoCuadrilla.crear('A1')).toThrow(ErrorCodigoCuadrillaInvalido);
            expect(() => CodigoCuadrilla.crear('A100')).toThrow(ErrorCodigoCuadrillaInvalido);
            expect(() => CodigoCuadrilla.crear('10A')).toThrow(ErrorCodigoCuadrillaInvalido);
            expect(() => CodigoCuadrilla.crear('1A1')).toThrow(ErrorCodigoCuadrillaInvalido);
        });

        it('debe poder generarse a partir de un número correlativo (ordinal 1..2574)', () => {
            expect(CodigoCuadrilla.desdeOrdinal(1).valor).toBe('A01');
            expect(CodigoCuadrilla.desdeOrdinal(99).valor).toBe('A99');
            expect(CodigoCuadrilla.desdeOrdinal(100).valor).toBe('B01');
            expect(CodigoCuadrilla.desdeOrdinal(198).valor).toBe('B99');
            expect(CodigoCuadrilla.desdeOrdinal(2574).valor).toBe('Z99');
        });

        it('debe convertir un código existente a su ordinal', () => {
            expect(CodigoCuadrilla.crear('A01').aOrdinal()).toBe(1);
            expect(CodigoCuadrilla.crear('A99').aOrdinal()).toBe(99);
            expect(CodigoCuadrilla.crear('B01').aOrdinal()).toBe(100);
            expect(CodigoCuadrilla.crear('Z99').aOrdinal()).toBe(2574);
        });

        it('debe fallar con ErrorCodigosCuadrillaAgotados si el ordinal supera 2574', () => {
            expect(() => CodigoCuadrilla.desdeOrdinal(2575)).toThrow(ErrorCodigosCuadrillaAgotados);
            expect(() => CodigoCuadrilla.desdeOrdinal(0)).toThrow(ErrorCodigoCuadrillaInvalido);
        });

        it('debe comparar igualdad de códigos', () => {
            const codA = CodigoCuadrilla.crear('A01');
            const codB = CodigoCuadrilla.crear('A01');
            const codC = CodigoCuadrilla.crear('A02');

            expect(codA.esIgualA(codB)).toBe(true);
            expect(codA.esIgualA(codC)).toBe(false);
        });
    });

    describe('NombreCuadrilla (PER-BR-010)', () => {
        it('debe crear un nombre válido de hasta 150 caracteres', () => {
            const nom = NombreCuadrilla.crear('Los Tareferos del Norte');
            expect(nom.valor).toBe('Los Tareferos del Norte');
        });

        it('debe recortar espacios externos', () => {
            const nom = NombreCuadrilla.crear('   Cuadrilla Sur   ');
            expect(nom.valor).toBe('Cuadrilla Sur');
        });

        it('debe permitir nombres repetidos entre Cuadrillas (invariante de dominio)', () => {
            const n1 = NombreCuadrilla.crear('Cosecha');
            const n2 = NombreCuadrilla.crear('Cosecha');
            expect(n1.valor).toBe(n2.valor);
        });

        it('debe rechazar nombres vacíos o que excedan 150 caracteres', () => {
            expect(() => NombreCuadrilla.crear('')).toThrow();
            expect(() => NombreCuadrilla.crear('   ')).toThrow();
            expect(() => NombreCuadrilla.crear('A'.repeat(151))).toThrow();
        });
    });

    describe('Errores de dominio de Cuadrilla', () => {
        it('deben instanciar con los códigos de error especificados', () => {
            expect(new ErrorCodigoCuadrillaInvalido('A00').codigo).toBe('PER_CODIGO_CUADRILLA_INVALIDO');
            expect(new ErrorCodigosCuadrillaAgotados().codigo).toBe('PER_CODIGOS_CUADRILLA_AGOTADOS');
            expect(new ErrorTransicionCuadrillaInvalida('Acción no permitida').codigo).toBe('PER_TRANSICION_CUADRILLA_INVALIDA');
            expect(new ErrorCapatazNoResponsable('cap-1').codigo).toBe('PER_CAPATAZ_NO_RESPONSABLE');
            expect(new ErrorTerritorioCuadrillaNoPermitido().codigo).toBe('PER_TERRITORIO_CUADRILLA_NO_PERMITIDO');
            expect(new ErrorMembresiaCuadrillaInvalida('Inactiva').codigo).toBe('PER_MEMBRESIA_CUADRILLA_INVALIDA');
            expect(new ErrorMembresiaSuperpuesta('emp-1').codigo).toBe('PER_MEMBRESIA_SUPERPUESTA');
            expect(new ErrorLiderInvalido('emp-1').codigo).toBe('PER_LIDER_INVALIDO');
            expect(new ErrorCuadrillaNoEncontrada('cuad-1').codigo).toBe('PER_CUADRILLA_NO_ENCONTRADA');
        });
    });
});
