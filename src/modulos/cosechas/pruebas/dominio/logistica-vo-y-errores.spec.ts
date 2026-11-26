import { EstadoEntrega } from '../../dominio/enumeraciones/estado-entrega.enum';
import { RemitoTraslado } from '../../dominio/objetos-valor/remito-traslado.vo';
import { TrazabilidadTransporte } from '../../dominio/objetos-valor/trazabilidad-transporte.vo';
import { ConciliacionMerma } from '../../dominio/objetos-valor/conciliacion-merma.vo';
import {
    ErrorSobreasignacionCosechaException,
    ErrorDespachoInvalidoException,
    ErrorConciliacionDestinoInvalidaException,
    ErrorEntregaNoEncontradaException,
    ErrorEstadoEntregaInvalidoException,
} from '../../dominio/errores/errores-cosechas';

describe('T01 - Dominio Logística Cosechas: Enumeraciones, VOs y Errores (PLAN-COS-0003)', () => {
    describe('EstadoEntrega enum', () => {
        it('debe contener los estados aprobados', () => {
            expect(EstadoEntrega.DESPACHADO).toBe('DESPACHADO');
            expect(EstadoEntrega.RECIBIDO).toBe('RECIBIDO');
            expect(EstadoEntrega.CONCILIADO).toBe('CONCILIADO');
        });
    });

    describe('RemitoTraslado', () => {
        it('debe aceptar número de remito normalizado', () => {
            const remito = new RemitoTraslado('R-0001-00001234');
            expect(remito.valor).toBe('R-0001-00001234');
        });

        it('debe rechazar remito vacío o con solo espacios con ErrorDespachoInvalidoException', () => {
            expect(() => new RemitoTraslado('')).toThrow(ErrorDespachoInvalidoException);
            expect(() => new RemitoTraslado('   ')).toThrow(ErrorDespachoInvalidoException);
        });
    });

    describe('TrazabilidadTransporte', () => {
        it('debe admitir datos completos de transporte', () => {
            const transporte = new TrazabilidadTransporte('Juan Pérez', 'AB 123 CD', '019318b2-570a-7dc3-b8df-d5a2f5f13450');
            expect(transporte.choferNombre).toBe('Juan Pérez');
            expect(transporte.vehiculoPatente).toBe('AB 123 CD');
            expect(transporte.transportistaTerceroId).toBe('019318b2-570a-7dc3-b8df-d5a2f5f13450');
        });

        it('debe admitir datos opcionales vacíos', () => {
            const transporte = new TrazabilidadTransporte();
            expect(transporte.choferNombre).toBeUndefined();
            expect(transporte.vehiculoPatente).toBeUndefined();
            expect(transporte.transportistaTerceroId).toBeUndefined();
        });
    });

    describe('ConciliacionMerma (COS-BR-010)', () => {
        it('debe calcular diferencia 0 sin requerir motivo cuando la cantidad coincide', () => {
            const conc = new ConciliacionMerma(10000, 10000);
            expect(conc.cantidadAceptada).toBe(10000);
            expect(conc.cantidadDiferencia).toBe(0);
            expect(conc.motivoDiferencia).toBeUndefined();
        });

        it('debe calcular merma positiva y exigir motivo explícito (ej: humedad)', () => {
            const conc = new ConciliacionMerma(10000, 9800, 'Merma por humedad');
            expect(conc.cantidadAceptada).toBe(9800);
            expect(conc.cantidadDiferencia).toBe(200);
            expect(conc.motivoDiferencia).toBe('Merma por humedad');
        });

        it('debe rechazar diferencia distinta de cero si no se suministra motivo (COS-BR-010)', () => {
            expect(() => new ConciliacionMerma(10000, 9800)).toThrow(ErrorConciliacionDestinoInvalidaException);
            expect(() => new ConciliacionMerma(10000, 9800, '')).toThrow(ErrorConciliacionDestinoInvalidaException);
            expect(() => new ConciliacionMerma(10000, 9800, '   ')).toThrow(ErrorConciliacionDestinoInvalidaException);
        });

        it('debe rechazar cantidad aceptada negativa', () => {
            expect(() => new ConciliacionMerma(10000, -500, 'error')).toThrow(ErrorConciliacionDestinoInvalidaException);
        });
    });

    describe('Errores RFC 9457 de Logística', () => {
        it('debe instanciar los errores con sus códigos y categorías correspondientes', () => {
            const errSobreasignacion = new ErrorSobreasignacionCosechaException();
            expect(errSobreasignacion.codigo).toBe('COS_SOBREASIGNACION_COSECHA');

            const errDespacho = new ErrorDespachoInvalidoException();
            expect(errDespacho.codigo).toBe('COS_DESPACHO_INVALIDO');

            const errConciliacion = new ErrorConciliacionDestinoInvalidaException();
            expect(errConciliacion.codigo).toBe('COS_CONCILIACION_DESTINO_INVALIDA');

            const errEntregaNoEnc = new ErrorEntregaNoEncontradaException('ent-1');
            expect(errEntregaNoEnc.codigo).toBe('COS_ENTREGA_NO_ENCONTRADA');

            const errEstadoEntrega = new ErrorEstadoEntregaInvalidoException();
            expect(errEstadoEntrega.codigo).toBe('COS_ESTADO_ENTREGA_INVALIDO');
        });
    });
});
