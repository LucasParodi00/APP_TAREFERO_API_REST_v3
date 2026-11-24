import { CategoriaError } from '../../../../comun/dominio';
import { SuperficieHectareas, SectorLote, FechaImplantacion, NombreCampana, PeriodoCampana } from '../../dominio/objetos-valor';
import { EstadoImplantacion, EstadoCampana, OrigenAlcanceCampana, EstadoCicloProductivo } from '../../dominio/enumeraciones';
import {
    ErrorSuperficieInvalida,
    ErrorSuperficieExcedida,
    ErrorSectorDuplicado,
    ErrorImplantacionInvalida,
    ErrorImplantacionNoEncontrada,
    ErrorCampanaInvalida,
    ErrorCampanaNoEncontrada,
    ErrorCicloProductivoInvalido,
    ErrorCicloNoEncontrado,
} from '../../dominio/errores';

describe('T01 — Objetos de valor y errores de Implantación, Campaña y Ciclo', () => {
    describe('Enumeraciones', () => {
        it('debe definir los estados de Implantación', () => {
            expect(EstadoImplantacion.ACTIVA).toBe('ACTIVA');
            expect(EstadoImplantacion.FINALIZADA).toBe('FINALIZADA');
        });

        it('debe definir los estados de Campaña', () => {
            expect(EstadoCampana.BORRADOR).toBe('BORRADOR');
            expect(EstadoCampana.ACTIVA).toBe('ACTIVA');
            expect(EstadoCampana.CERRADA).toBe('CERRADA');
        });

        it('debe definir los orígenes de alcance de Campaña', () => {
            expect(OrigenAlcanceCampana.INICIAL).toBe('INICIAL');
            expect(OrigenAlcanceCampana.AMPLIACION).toBe('AMPLIACION');
        });

        it('debe definir los estados de Ciclo productivo', () => {
            expect(EstadoCicloProductivo.ACTIVO).toBe('ACTIVO');
            expect(EstadoCicloProductivo.FINALIZADO).toBe('FINALIZADO');
        });
    });

    describe('SuperficieHectareas', () => {
        it('debe crear una superficie válida positiva', () => {
            const sup = SuperficieHectareas.crear(10.5);
            expect(sup.valor).toBe(10.5);
        });

        it('debe rechazar superficie menor o igual a cero', () => {
            expect(() => SuperficieHectareas.crear(0)).toThrow(ErrorSuperficieInvalida);
            expect(() => SuperficieHectareas.crear(-5)).toThrow(ErrorSuperficieInvalida);
        });

        it('debe rechazar valor no numérico o NaN', () => {
            expect(() => SuperficieHectareas.crear(NaN)).toThrow(ErrorSuperficieInvalida);
        });

        it('debe rechazar superficie mayor al límite máximo razonable (1000000)', () => {
            expect(() => SuperficieHectareas.crear(1000001)).toThrow(ErrorSuperficieInvalida);
        });
    });

    describe('SectorLote', () => {
        it('debe normalizar y colapsar espacios', () => {
            const sec = SectorLote.crear('  Sector   Norte A  ');
            expect(sec?.valor).toBe('Sector Norte A');
            expect(sec?.normalizado).toBe('sector norte a');
        });

        it('debe permitir undefined o null devolviendo null/undefined', () => {
            expect(SectorLote.crear(undefined)).toBeNull();
            expect(SectorLote.crear(null)).toBeNull();
            expect(SectorLote.crear('   ')).toBeNull();
        });

        it('debe rechazar sectores que excedan 100 caracteres', () => {
            expect(() => SectorLote.crear('a'.repeat(101))).toThrow(ErrorImplantacionInvalida);
        });
    });

    describe('FechaImplantacion', () => {
        it('debe crear fecha válida en formato ISO YYYY-MM-DD', () => {
            const fi = FechaImplantacion.crear('2026-11-20');
            expect(fi.valor).toBe('2026-11-20');
        });

        it('debe rechazar formato inválido', () => {
            expect(() => FechaImplantacion.crear('20-11-2026')).toThrow(ErrorImplantacionInvalida);
            expect(() => FechaImplantacion.crear('')).toThrow(ErrorImplantacionInvalida);
            expect(() => FechaImplantacion.crear('invalida')).toThrow(ErrorImplantacionInvalida);
        });
    });

    describe('NombreCampana', () => {
        it('debe crear nombre válido colapsando espacios', () => {
            const nom = NombreCampana.crear('   Campaña   2026 / 2027  ');
            expect(nom.valor).toBe('Campaña 2026 / 2027');
        });

        it('debe rechazar nombre vacío o superior a 150 caracteres', () => {
            expect(() => NombreCampana.crear('')).toThrow(ErrorCampanaInvalida);
            expect(() => NombreCampana.crear('   ')).toThrow(ErrorCampanaInvalida);
            expect(() => NombreCampana.crear('c'.repeat(151))).toThrow(ErrorCampanaInvalida);
        });
    });

    describe('PeriodoCampana', () => {
        it('debe crear un período válido con inicio y fin tentativa posterior', () => {
            const per = PeriodoCampana.crear('2026-06-01', '2027-05-31');
            expect(per.fechaInicio).toBe('2026-06-01');
            expect(per.fechaFinTentativa).toBe('2027-05-31');
        });

        it('debe rechazar si fin tentativa es anterior a inicio', () => {
            expect(() => PeriodoCampana.crear('2027-06-01', '2027-05-31')).toThrow(ErrorCampanaInvalida);
        });

        it('debe validar fecha real de cierre posterior o igual a fecha de inicio (CUL-BR-017)', () => {
            const per = PeriodoCampana.crear('2026-06-01', '2027-05-31');
            expect(() => per.validarFechaCierre('2026-05-30')).toThrow(ErrorCampanaInvalida);
            expect(() => per.validarFechaCierre('2027-06-15')).not.toThrow();
        });
    });

    describe('Errores RFC 9457', () => {
        it('deben heredar de ErrorDominioContextoProductivo y definir códigos canónicos', () => {
            const e1 = new ErrorSuperficieInvalida('Superficie inválida');
            expect(e1.codigo).toBe('CUL_SUPERFICIE_INVALIDA');
            expect(e1.categoria).toBe(CategoriaError.VALIDACION);

            const e2 = new ErrorSuperficieExcedida('Superficie excedida');
            expect(e2.codigo).toBe('CUL_SUPERFICIE_EXCEDIDA');
            expect(e2.categoria).toBe(CategoriaError.VALIDACION);

            const e3 = new ErrorSectorDuplicado('Sector duplicado');
            expect(e3.codigo).toBe('CUL_SECTOR_DUPLICADO');
            expect(e3.categoria).toBe(CategoriaError.CONFLICTO);

            const e4 = new ErrorImplantacionInvalida('Implantación inválida');
            expect(e4.codigo).toBe('CUL_IMPLANTACION_INVALIDA');
            expect(e4.categoria).toBe(CategoriaError.VALIDACION);

            const e5 = new ErrorImplantacionNoEncontrada('Implantación no encontrada');
            expect(e5.codigo).toBe('CUL_IMPLANTACION_NO_ENCONTRADA');
            expect(e5.categoria).toBe(CategoriaError.NO_ENCONTRADO);

            const e6 = new ErrorCampanaInvalida('Campaña inválida');
            expect(e6.codigo).toBe('CUL_CAMPANA_INVALIDA');
            expect(e6.categoria).toBe(CategoriaError.VALIDACION);

            const e7 = new ErrorCampanaNoEncontrada('Campaña no encontrada');
            expect(e7.codigo).toBe('CUL_CAMPANA_NO_ENCONTRADA');
            expect(e7.categoria).toBe(CategoriaError.NO_ENCONTRADO);

            const e8 = new ErrorCicloProductivoInvalido('Ciclo inválido');
            expect(e8.codigo).toBe('CUL_CICLO_INVALIDO');
            expect(e8.categoria).toBe(CategoriaError.VALIDACION);

            const e9 = new ErrorCicloNoEncontrado('Ciclo no encontrado');
            expect(e9.codigo).toBe('CUL_CICLO_NO_ENCONTRADO');
            expect(e9.categoria).toBe(CategoriaError.NO_ENCONTRADO);
        });
    });
});
