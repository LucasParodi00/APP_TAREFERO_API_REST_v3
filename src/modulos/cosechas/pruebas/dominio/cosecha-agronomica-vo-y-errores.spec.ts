import { EstadoCosecha } from '../../dominio/enumeraciones/estado-cosecha.enum';
import { MomentoPesaje } from '../../dominio/enumeraciones/momento-pesaje.enum';
import { PesadaBascula } from '../../dominio/objetos-valor/pesada-bascula.vo';
import { PartidaCosecha } from '../../dominio/objetos-valor/partida-cosecha.vo';
import { ContextoAgronomicoSnapshot } from '../../dominio/objetos-valor/contexto-agronomico-snapshot.vo';
import {
    ErrorContextoAgronomicoInvalidoException,
    ErrorPesajeInvalidoException,
    ErrorCosechaNoEncontradaException,
    ErrorEstadoCosechaInvalidoException,
} from '../../dominio/errores/errores-cosechas';

describe('T01 - Dominio Cosechas: Enumeraciones, VOs y Errores Agronómicos (PLAN-COS-0002)', () => {
    describe('Enumeraciones agronómicas', () => {
        it('debe contener los estados de cosecha esperados', () => {
            expect(EstadoCosecha.BORRADOR).toBe('BORRADOR');
            expect(EstadoCosecha.CONFIRMADA).toBe('CONFIRMADA');
            expect(EstadoCosecha.CERRADA).toBe('CERRADA');
        });

        it('debe contener los momentos de pesaje esperados', () => {
            expect(MomentoPesaje.ORIGEN).toBe('ORIGEN');
            expect(MomentoPesaje.DESTINO).toBe('DESTINO');
        });
    });

    describe('PesadaBascula (COS-BR-007)', () => {
        it('debe derivar automáticamente pesoNeto = pesoBruto - pesoTara cuando los valores son válidos', () => {
            const pesada = new PesadaBascula(15000, 5000);
            expect(pesada.pesoBruto).toBe(15000);
            expect(pesada.pesoTara).toBe(5000);
            expect(pesada.pesoNeto).toBe(10000);
        });

        it('debe aceptar tara igual a bruto arrojando peso neto 0', () => {
            const pesada = new PesadaBascula(5000, 5000);
            expect(pesada.pesoNeto).toBe(0);
        });

        it('debe rechazar cuando pesoTara > pesoBruto con ErrorPesajeInvalidoException', () => {
            expect(() => new PesadaBascula(5000, 6000)).toThrow(ErrorPesajeInvalidoException);
        });

        it('debe rechazar valores negativos o no numéricos', () => {
            expect(() => new PesadaBascula(-100, 0)).toThrow(ErrorPesajeInvalidoException);
            expect(() => new PesadaBascula(100, -50)).toThrow(ErrorPesajeInvalidoException);
            expect(() => new PesadaBascula(NaN, 0)).toThrow(ErrorPesajeInvalidoException);
            expect(() => new PesadaBascula(100, Infinity)).toThrow(ErrorPesajeInvalidoException);
        });
    });

    describe('PartidaCosecha', () => {
        it('debe aceptar código de partida alfanumérico normalizado', () => {
            const partida = new PartidaCosecha('PART-2026-001');
            expect(partida.valor).toBe('PART-2026-001');
        });

        it('debe rechazar código vacío o solo espacios en blanco', () => {
            expect(() => new PartidaCosecha('')).toThrow(ErrorContextoAgronomicoInvalidoException);
            expect(() => new PartidaCosecha('   ')).toThrow(ErrorContextoAgronomicoInvalidoException);
        });
    });

    describe('ContextoAgronomicoSnapshot (COS-BR-006)', () => {
        const chacraId = '019318b2-570a-7dc3-b8df-d5a2f5f13456';
        const loteId = '019318b2-570a-7dc3-b8df-d5a2f5f13457';
        const implantacionId = '019318b2-570a-7dc3-b8df-d5a2f5f13458';
        const cicloProductivoId = '019318b2-570a-7dc3-b8df-d5a2f5f13459';
        const laborId = '019318b2-570a-7dc3-b8df-d5a2f5f13460';

        it('debe instanciar contexto agronómico con labor opcional', () => {
            const ctx = new ContextoAgronomicoSnapshot(chacraId, loteId, implantacionId, cicloProductivoId, laborId);
            expect(ctx.chacraId).toBe(chacraId);
            expect(ctx.loteId).toBe(loteId);
            expect(ctx.implantacionId).toBe(implantacionId);
            expect(ctx.cicloProductivoId).toBe(cicloProductivoId);
            expect(ctx.laborId).toBe(laborId);
        });

        it('debe instanciar contexto agronómico sin labor', () => {
            const ctx = new ContextoAgronomicoSnapshot(chacraId, loteId, implantacionId, cicloProductivoId);
            expect(ctx.laborId).toBeUndefined();
        });

        it('debe rechazar si falta algún UUID obligatorio o no tiene formato válido', () => {
            expect(() => new ContextoAgronomicoSnapshot('', loteId, implantacionId, cicloProductivoId)).toThrow(
                ErrorContextoAgronomicoInvalidoException,
            );
            expect(() => new ContextoAgronomicoSnapshot(chacraId, 'invalido', implantacionId, cicloProductivoId)).toThrow(
                ErrorContextoAgronomicoInvalidoException,
            );
        });
    });

    describe('Errores canónicos RFC 9457', () => {
        it('debe exponer códigos y categorías correctas', () => {
            const errContexto = new ErrorContextoAgronomicoInvalidoException();
            expect(errContexto.codigo).toBe('COS_CONTEXTO_AGRONOMICO_INVALIDO');

            const errPesaje = new ErrorPesajeInvalidoException();
            expect(errPesaje.codigo).toBe('COS_PESAJE_INVALIDO');

            const errCosechaNoEnc = new ErrorCosechaNoEncontradaException('123');
            expect(errCosechaNoEnc.codigo).toBe('COS_COSECHA_NO_ENCONTRADA');

            const errEstado = new ErrorEstadoCosechaInvalidoException();
            expect(errEstado.codigo).toBe('COS_ESTADO_COSECHA_INVALIDO');
        });
    });
});
