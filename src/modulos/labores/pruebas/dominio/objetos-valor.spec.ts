import { CodigoTipoLabor } from '../../dominio/objetos-valor/codigo-tipo-labor.vo';
import { NombreTipoLabor } from '../../dominio/objetos-valor/nombre-tipo-labor.vo';
import { ErrorTipoLaborInvalido } from '../../dominio/errores/errores-labores';

describe('T01 - Value Objects de Tipo de Labor (Dominio)', () => {
    describe('CodigoTipoLabor', () => {
        it('debe crear un código válido y normalizarlo en mayúsculas y sin espacios laterales', () => {
            const vo = new CodigoTipoLabor('  poda_2026  ');
            expect(vo.valor).toBe('PODA_2026');
        });

        it('debe rechazar un código vacío o compuesto únicamente de espacios con ErrorTipoLaborInvalido', () => {
            expect(() => new CodigoTipoLabor('')).toThrow(ErrorTipoLaborInvalido);
            expect(() => new CodigoTipoLabor('   ')).toThrow(ErrorTipoLaborInvalido);
        });

        it('debe rechazar un código con longitud mayor a 50 caracteres', () => {
            const codigoLargo = 'A'.repeat(51);
            expect(() => new CodigoTipoLabor(codigoLargo)).toThrow(ErrorTipoLaborInvalido);
        });

        it('debe comparar igualdad por valor correctamente', () => {
            const vo1 = new CodigoTipoLabor('COSECHA');
            const vo2 = new CodigoTipoLabor('cosecha');
            const vo3 = new CodigoTipoLabor('SIEMBRA');
            expect(vo1.equals(vo2)).toBe(true);
            expect(vo1.equals(vo3)).toBe(false);
        });
    });

    describe('NombreTipoLabor', () => {
        it('debe crear un nombre válido y normalizar espacios circundantes', () => {
            const vo = new NombreTipoLabor('  Cosecha Gruesa Manual  ');
            expect(vo.valor).toBe('Cosecha Gruesa Manual');
        });

        it('debe rechazar un nombre vacío o compuesto únicamente de espacios con ErrorTipoLaborInvalido', () => {
            expect(() => new NombreTipoLabor('')).toThrow(ErrorTipoLaborInvalido);
            expect(() => new NombreTipoLabor('   ')).toThrow(ErrorTipoLaborInvalido);
        });

        it('debe rechazar un nombre con longitud superior a 150 caracteres', () => {
            const nombreLargo = 'N'.repeat(151);
            expect(() => new NombreTipoLabor(nombreLargo)).toThrow(ErrorTipoLaborInvalido);
        });

        it('debe comparar igualdad por valor correctamente', () => {
            const vo1 = new NombreTipoLabor('Poda de Invierno');
            const vo2 = new NombreTipoLabor('Poda de Invierno');
            const vo3 = new NombreTipoLabor('Poda de Verano');
            expect(vo1.equals(vo2)).toBe(true);
            expect(vo1.equals(vo3)).toBe(false);
        });
    });
});
