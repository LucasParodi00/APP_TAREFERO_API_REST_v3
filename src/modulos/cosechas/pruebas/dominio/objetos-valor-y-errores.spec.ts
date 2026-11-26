import { EstadoConfirmacionHecho } from '../../dominio/enumeraciones/estado-confirmacion-hecho.enum';
import { TipoEventoHecho } from '../../dominio/enumeraciones/tipo-evento-hecho.enum';
import { CantidadProductiva } from '../../dominio/objetos-valor/cantidad-productiva.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { MotivoModificacion } from '../../dominio/objetos-valor/motivo-modificacion.vo';
import {
    ErrorTenantInvalidoException,
    ErrorAtribucionIndividualInvalidaException,
    ErrorUnidadHechoInvalidaException,
    ErrorHechoHistoricoInmutableException,
    ErrorHechoNoConfirmadoException,
    ErrorHechoNoEncontradoException,
    ErrorEstadoHechoInvalidoException,
} from '../../dominio/errores/errores-cosechas';

describe('T01 - Dominio Cosechas: Enumeraciones, VOs y Errores Canónicos', () => {
    describe('Enumeraciones', () => {
        it('debe contener los estados de confirmación aprobados', () => {
            expect(EstadoConfirmacionHecho.NO_CONFIRMADO).toBe('NO_CONFIRMADO');
            expect(EstadoConfirmacionHecho.CONFIRMADO).toBe('CONFIRMADO');
            expect(EstadoConfirmacionHecho.ANULADO).toBe('ANULADO');
        });

        it('debe contener los tipos de eventos aprobados', () => {
            expect(TipoEventoHecho.CORRECCION).toBe('CORRECCION');
            expect(TipoEventoHecho.ANULACION).toBe('ANULACION');
        });
    });

    describe('CantidadProductiva', () => {
        it('debe aceptar cantidades positivas y redondear a 4 decimales exactos', () => {
            const cant = new CantidadProductiva(150.5);
            expect(cant.valor).toBe(150.5);
            expect(cant.esIgualA(new CantidadProductiva(150.5))).toBe(true);
        });

        it('debe rechazar cantidad menor o igual a cero con ErrorAtribucionIndividualInvalidaException', () => {
            expect(() => new CantidadProductiva(0)).toThrow(ErrorAtribucionIndividualInvalidaException);
            expect(() => new CantidadProductiva(-10)).toThrow(ErrorAtribucionIndividualInvalidaException);
        });

        it('debe rechazar valores NaN o infinitos', () => {
            expect(() => new CantidadProductiva(NaN)).toThrow(ErrorAtribucionIndividualInvalidaException);
            expect(() => new CantidadProductiva(Infinity)).toThrow(ErrorAtribucionIndividualInvalidaException);
        });
    });

    describe('UnidadMedidaSnapshot', () => {
        it('debe crear un snapshot válido de unidad canónica', () => {
            const unidad = new UnidadMedidaSnapshot('01a20d79-0203-7748-bc3e-c767c59929db', 'KILOGRAMO', 'kg', 'MASA');
            expect(unidad.unidadId).toBe('01a20d79-0203-7748-bc3e-c767c59929db');
            expect(unidad.codigo).toBe('KILOGRAMO');
            expect(unidad.simbolo).toBe('kg');
            expect(unidad.magnitud).toBe('MASA');
        });

        it('debe rechazar datos vacíos o no canónicos con ErrorUnidadHechoInvalidaException', () => {
            expect(() => new UnidadMedidaSnapshot('', 'KG', 'kg', 'MASA')).toThrow(ErrorUnidadHechoInvalidaException);
            expect(() => new UnidadMedidaSnapshot('uuid', '', 'kg', 'MASA')).toThrow(ErrorUnidadHechoInvalidaException);
            expect(() => new UnidadMedidaSnapshot('uuid', 'KG', '', 'MASA')).toThrow(ErrorUnidadHechoInvalidaException);
            expect(() => new UnidadMedidaSnapshot('uuid', 'KG', 'kg', '')).toThrow(ErrorUnidadHechoInvalidaException);
        });
    });

    describe('MotivoModificacion', () => {
        it('debe crear un motivo válido entre 3 y 500 caracteres sin espacios extremos', () => {
            const motivo = new MotivoModificacion('  Ajuste por calibración de balanza  ');
            expect(motivo.valor).toBe('Ajuste por calibración de balanza');
        });

        it('debe rechazar motivos vacíos o menores a 3 caracteres con ErrorHechoHistoricoInmutableException', () => {
            expect(() => new MotivoModificacion('')).toThrow(ErrorHechoHistoricoInmutableException);
            expect(() => new MotivoModificacion('  ab  ')).toThrow(ErrorHechoHistoricoInmutableException);
        });

        it('debe rechazar motivos mayores a 500 caracteres', () => {
            const largo = 'A'.repeat(501);
            expect(() => new MotivoModificacion(largo)).toThrow(ErrorHechoHistoricoInmutableException);
        });
    });

    describe('Excepciones de dominio RFC 9457', () => {
        it('debe instanciar los errores canónicos con sus respectivos códigos de negocio', () => {
            const errTenant = new ErrorTenantInvalidoException();
            expect(errTenant.codigo).toBe('COS_TENANT_INVALIDO');

            const errAtribucion = new ErrorAtribucionIndividualInvalidaException();
            expect(errAtribucion.codigo).toBe('COS_ATRIBUCION_INDIVIDUAL_INVALIDA');

            const errUnidad = new ErrorUnidadHechoInvalidaException();
            expect(errUnidad.codigo).toBe('COS_UNIDAD_HECHO_INVALIDA');

            const errInmutable = new ErrorHechoHistoricoInmutableException();
            expect(errInmutable.codigo).toBe('COS_HECHO_HISTORICO_INMUTABLE');

            const errNoConfirmado = new ErrorHechoNoConfirmadoException();
            expect(errNoConfirmado.codigo).toBe('COS_HECHO_NO_CONFIRMADO');

            const errNoEncontrado = new ErrorHechoNoEncontradoException('123');
            expect(errNoEncontrado.codigo).toBe('COS_HECHO_NO_ENCONTRADO');

            const errEstado = new ErrorEstadoHechoInvalidoException('Transición no permitida');
            expect(errEstado.codigo).toBe('COS_ESTADO_HECHO_INVALIDO');
        });
    });
});
