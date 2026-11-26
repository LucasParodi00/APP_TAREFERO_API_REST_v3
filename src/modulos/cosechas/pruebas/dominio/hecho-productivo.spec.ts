import { HechoProductivo } from '../../dominio/agregados/hecho-productivo';
import { EstadoConfirmacionHecho } from '../../dominio/enumeraciones/estado-confirmacion-hecho.enum';
import { TipoEventoHecho } from '../../dominio/enumeraciones/tipo-evento-hecho.enum';
import { CantidadProductiva } from '../../dominio/objetos-valor/cantidad-productiva.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { MotivoModificacion } from '../../dominio/objetos-valor/motivo-modificacion.vo';
import {
    ErrorTenantInvalidoException,
    ErrorAtribucionIndividualInvalidaException,
    ErrorEstadoHechoInvalidoException,
    ErrorHechoHistoricoInmutableException,
} from '../../dominio/errores/errores-cosechas';

describe('T02 - Dominio Cosechas: Entidades, Agregado HechoProductivo y Reglas BR-001 a BR-005', () => {
    const empresaId = '01a20d79-0001-7000-8000-000000000001';
    const origenId = '01a20d79-0002-7000-8000-000000000002';
    const empleadoId = '01a20d79-0003-7000-8000-000000000003';
    const actorCuentaId = '01a20d79-0004-7000-8000-000000000004';
    const fechaHora = new Date('2026-11-25T10:00:00Z');

    const unidadKg = new UnidadMedidaSnapshot('01a20d79-0203-7748-bc3e-c767c59929db', 'KILOGRAMO', 'kg', 'MASA');

    describe('COS-BR-001 — Pertenencia empresarial del hecho', () => {
        it('debe registrar el hecho si empresa, origen y empleado pertenecen a la misma empresa', () => {
            const hecho = HechoProductivo.registrar({
                id: '01a20d79-0010-7000-8000-000000000010',
                empresaId,
                origenCosechaProduccionId: origenId,
                empleadoId,
                cantidad: new CantidadProductiva(120.5),
                unidad: unidadKg,
                creadoEn: fechaHora,
            });

            expect(hecho.id).toBe('01a20d79-0010-7000-8000-000000000010');
            expect(hecho.empresaId).toBe(empresaId);
            expect(hecho.origenCosechaProduccionId).toBe(origenId);
            expect(hecho.empleadoId).toBe(empleadoId);
            expect(hecho.versionVigente.numero).toBe(1);
            expect(hecho.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.NO_CONFIRMADO);
        });

        it('debe rechazar si falta la empresa con ErrorTenantInvalidoException', () => {
            expect(() =>
                HechoProductivo.registrar({
                    id: '01a20d79-0010-7000-8000-000000000010',
                    empresaId: '',
                    origenCosechaProduccionId: origenId,
                    empleadoId,
                    cantidad: new CantidadProductiva(100),
                    unidad: unidadKg,
                    creadoEn: fechaHora,
                }),
            ).toThrow(ErrorTenantInvalidoException);
        });
    });

    describe('COS-BR-002 — Atribución productiva individual', () => {
        it('debe rechazar registro sin empleado individual asignado', () => {
            expect(() =>
                HechoProductivo.registrar({
                    id: '01a20d79-0010-7000-8000-000000000010',
                    empresaId,
                    origenCosechaProduccionId: origenId,
                    empleadoId: '',
                    cantidad: new CantidadProductiva(100),
                    unidad: unidadKg,
                    creadoEn: fechaHora,
                }),
            ).toThrow(ErrorAtribucionIndividualInvalidaException);
        });
    });

    describe('COS-BR-005 — Ciclo de confirmación', () => {
        it('debe confirmar un hecho NO_CONFIRMADO pasando a CONFIRMADO', () => {
            const hecho = HechoProductivo.registrar({
                id: '01a20d79-0010-7000-8000-000000000010',
                empresaId,
                origenCosechaProduccionId: origenId,
                empleadoId,
                cantidad: new CantidadProductiva(150),
                unidad: unidadKg,
                creadoEn: fechaHora,
            });

            const fechaConfirmacion = new Date('2026-11-25T11:00:00Z');
            hecho.confirmar(actorCuentaId, fechaConfirmacion);

            expect(hecho.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.CONFIRMADO);
            expect(hecho.actualizadoEn).toEqual(fechaConfirmacion);
        });

        it('debe rechazar confirmar un hecho ya confirmado', () => {
            const hecho = HechoProductivo.registrar({
                id: '01a20d79-0010-7000-8000-000000000010',
                empresaId,
                origenCosechaProduccionId: origenId,
                empleadoId,
                cantidad: new CantidadProductiva(150),
                unidad: unidadKg,
                creadoEn: fechaHora,
            });

            hecho.confirmar(actorCuentaId, fechaHora);
            expect(() => hecho.confirmar(actorCuentaId, fechaHora)).toThrow(ErrorEstadoHechoInvalidoException);
        });
    });

    describe('COS-BR-004 — Historia de correcciones y anulaciones', () => {
        it('debe corregir un hecho confirmado creando nueva versión inmutable y registrando evento', () => {
            const hecho = HechoProductivo.registrar({
                id: '01a20d79-0010-7000-8000-000000000010',
                empresaId,
                origenCosechaProduccionId: origenId,
                empleadoId,
                cantidad: new CantidadProductiva(150),
                unidad: unidadKg,
                creadoEn: fechaHora,
            });
            hecho.confirmar(actorCuentaId, fechaHora);

            const v1Id = hecho.versionVigente.id;
            const fechaCorreccion = new Date('2026-11-25T12:00:00Z');
            const nuevaCantidad = new CantidadProductiva(180);
            const motivo = new MotivoModificacion('Error de pesada manual');

            hecho.corregir({
                nuevaVersionId: '01a20d79-0020-7000-8000-000000000020',
                eventoId: '01a20d79-0030-7000-8000-000000000030',
                nuevaCantidad,
                nuevaUnidad: unidadKg,
                actorCuentaId,
                motivo,
                fecha: fechaCorreccion,
            });

            expect(hecho.versiones.length).toBe(2);
            expect(hecho.versiones[0].id).toBe(v1Id);
            expect(hecho.versiones[0].cantidad.valor).toBe(150);
            expect(hecho.versiones[0].numero).toBe(1);

            expect(hecho.versionVigente.id).toBe('01a20d79-0020-7000-8000-000000000020');
            expect(hecho.versionVigente.numero).toBe(2);
            expect(hecho.versionVigente.cantidad.valor).toBe(180);
            expect(hecho.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.CONFIRMADO);

            expect(hecho.eventos.length).toBe(1);
            expect(hecho.eventos[0].tipo).toBe(TipoEventoHecho.CORRECCION);
            expect(hecho.eventos[0].versionAfectadaId).toBe(v1Id);
            expect(hecho.eventos[0].versionSustitutaId).toBe(hecho.versionVigente.id);
            expect(hecho.eventos[0].motivo.valor).toBe('Error de pesada manual');
        });

        it('debe anular un hecho confirmado pasando a ANULADO sin versión sustituta', () => {
            const hecho = HechoProductivo.registrar({
                id: '01a20d79-0010-7000-8000-000000000010',
                empresaId,
                origenCosechaProduccionId: origenId,
                empleadoId,
                cantidad: new CantidadProductiva(150),
                unidad: unidadKg,
                creadoEn: fechaHora,
            });
            hecho.confirmar(actorCuentaId, fechaHora);

            const v1Id = hecho.versionVigente.id;
            const fechaAnulacion = new Date('2026-11-25T13:00:00Z');
            const motivo = new MotivoModificacion('Empleado asignado por error');

            hecho.anular({
                eventoId: '01a20d79-0040-7000-8000-000000000040',
                actorCuentaId,
                motivo,
                fecha: fechaAnulacion,
            });

            expect(hecho.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.ANULADO);
            expect(hecho.eventos.length).toBe(1);
            expect(hecho.eventos[0].tipo).toBe(TipoEventoHecho.ANULACION);
            expect(hecho.eventos[0].versionAfectadaId).toBe(v1Id);
            expect(hecho.eventos[0].versionSustitutaId).toBeNull();
        });

        it('debe rechazar modificar o anular un hecho ya anulado', () => {
            const hecho = HechoProductivo.registrar({
                id: '01a20d79-0010-7000-8000-000000000010',
                empresaId,
                origenCosechaProduccionId: origenId,
                empleadoId,
                cantidad: new CantidadProductiva(150),
                unidad: unidadKg,
                creadoEn: fechaHora,
            });
            hecho.confirmar(actorCuentaId, fechaHora);

            hecho.anular({
                eventoId: '01a20d79-0040-7000-8000-000000000040',
                actorCuentaId,
                motivo: new MotivoModificacion('Anulación previa'),
                fecha: fechaHora,
            });

            expect(() =>
                hecho.anular({
                    eventoId: '01a20d79-0041-7000-8000-000000000041',
                    actorCuentaId,
                    motivo: new MotivoModificacion('Reanular'),
                    fecha: fechaHora,
                }),
            ).toThrow(ErrorEstadoHechoInvalidoException);
        });
    });
});
