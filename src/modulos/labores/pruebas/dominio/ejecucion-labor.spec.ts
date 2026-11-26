import { EjecucionLabor } from '../../dominio/entidades/ejecucion-labor.entidad';
import { EventoEjecucion } from '../../dominio/entidades/evento-ejecucion.entidad';
import { VersionEjecucion } from '../../dominio/entidades/version-ejecucion.entidad';
import { MotivoCancelacion } from '../../dominio/objetos-valor/motivo-cancelacion.vo';
import { EstadoEjecucionLabor, TipoEventoEjecucion } from '../../dominio/enumeraciones';
import {
    ErrorTenantInvalido,
    ErrorTransicionEjecucionInvalida,
    ErrorCancelacionInvalida,
} from '../../dominio/errores/errores-labores';

describe('PLAN-LAB-0003 - T03: Agregado EjecucionLabor y Eventos de Ciclo de Vida (Dominio)', () => {
    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const campaniaId = '018f3a2b-8c6e-7000-8000-000000000002';
    const tipoLaborId = '018f3a2b-8c6e-7000-8000-000000000003';
    const ordenLaborId = '018f3a2b-8c6e-7000-8000-000000000004';
    const cuentaId = '018f3a2b-8c6e-7000-8000-000000000005';
    const ahora = new Date('2026-11-25T08:00:00Z');

    describe('EventoEjecucion', () => {
        it('debe crear un evento de auditoría válido', () => {
            const ev = EventoEjecucion.crear({
                empresaId,
                ejecucionLaborId: '018f3a2b-8c6e-7000-8000-000000000010',
                tipoEvento: TipoEventoEjecucion.INICIADA,
                cuentaId,
            });

            expect(ev.id).toBeDefined();
            expect(ev.tipoEvento).toBe(TipoEventoEjecucion.INICIADA);
            expect(ev.cuentaId).toBe(cuentaId);
            expect(ev.ocurridoEn).toBeDefined();
        });
    });

    describe('EjecucionLabor (Agregado)', () => {
        it('debe crear una Ejecucion en estado EN_CURSO con versión inicial 1 y eventos CREADA/INICIADA', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                ordenLaborId,
                inicioReal: ahora,
                chacraId: '018f3a2b-8c6e-7000-8000-000000000020',
                loteId: '018f3a2b-8c6e-7000-8000-000000000021',
                creadaPorCuentaId: cuentaId,
            });

            expect(ejecucion.id).toBeDefined();
            expect(ejecucion.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
            expect(ejecucion.versionActualNumero).toBe(1);
            expect(ejecucion.versiones).toHaveLength(1);
            expect(ejecucion.eventos).toHaveLength(2);
            expect(ejecucion.eventos[0].tipoEvento).toBe(TipoEventoEjecucion.CREADA);
            expect(ejecucion.eventos[1].tipoEvento).toBe(TipoEventoEjecucion.INICIADA);
        });

        it('debe rechazar empresaId inválida con ErrorTenantInvalido', () => {
            expect(() =>
                EjecucionLabor.crear({
                    empresaId: '',
                    campaniaId,
                    tipoLaborId,
                    inicioReal: ahora,
                    creadaPorCuentaId: cuentaId,
                }),
            ).toThrow(ErrorTenantInvalido);
        });

        it('debe pausar una ejecución EN_CURSO y registrar evento PAUSADA', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioReal: ahora,
                creadaPorCuentaId: cuentaId,
            });

            ejecucion.pausar(cuentaId);
            expect(ejecucion.estado).toBe(EstadoEjecucionLabor.PAUSADA);
            expect(ejecucion.version).toBe(2);
            expect(ejecucion.eventos[ejecucion.eventos.length - 1].tipoEvento).toBe(TipoEventoEjecucion.PAUSADA);
        });

        it('debe rechazar pausar si ya está PAUSADA', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioReal: ahora,
                creadaPorCuentaId: cuentaId,
            });

            ejecucion.pausar(cuentaId);
            expect(() => ejecucion.pausar(cuentaId)).toThrow(ErrorTransicionEjecucionInvalida);
        });

        it('debe reanudar una ejecución PAUSADA y registrar evento REANUDADA', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioReal: ahora,
                creadaPorCuentaId: cuentaId,
            });

            ejecucion.pausar(cuentaId);
            ejecucion.reanudar(cuentaId);
            expect(ejecucion.estado).toBe(EstadoEjecucionLabor.EN_CURSO);
            expect(ejecucion.version).toBe(3);
            expect(ejecucion.eventos[ejecucion.eventos.length - 1].tipoEvento).toBe(TipoEventoEjecucion.REANUDADA);
        });

        it('debe finalizar una ejecución EN_CURSO estableciendo finReal y evento FINALIZADA', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioReal: ahora,
                creadaPorCuentaId: cuentaId,
            });

            const finReal = new Date('2026-11-25T16:00:00Z');
            ejecucion.finalizar(cuentaId, finReal);

            expect(ejecucion.estado).toBe(EstadoEjecucionLabor.FINALIZADA);
            expect(ejecucion.versionActual.finReal).toEqual(finReal);
            expect(ejecucion.eventos[ejecucion.eventos.length - 1].tipoEvento).toBe(TipoEventoEjecucion.FINALIZADA);
        });

        it('debe cancelar una ejecución con motivo obligatorio y evento CANCELADA', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioReal: ahora,
                creadaPorCuentaId: cuentaId,
            });

            const motivo = new MotivoCancelacion('Lluvia torrencial que anegó el lote');
            ejecucion.cancelar(cuentaId, motivo);

            expect(ejecucion.estado).toBe(EstadoEjecucionLabor.CANCELADA);
            expect(ejecucion.motivoCancelacion?.valor).toBe('Lluvia torrencial que anegó el lote');
            expect(ejecucion.eventos[ejecucion.eventos.length - 1].tipoEvento).toBe(TipoEventoEjecucion.CANCELADA);
        });

        it('debe rechazar cancelar sin motivo válido', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioReal: ahora,
                creadaPorCuentaId: cuentaId,
            });

            expect(() => ejecucion.cancelar(cuentaId, null as any)).toThrow(ErrorCancelacionInvalida);
        });

        it('debe rechazar finalizar una ejecución ya CANCELADA', () => {
            const ejecucion = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioReal: ahora,
                creadaPorCuentaId: cuentaId,
            });

            ejecucion.cancelar(cuentaId, new MotivoCancelacion('Cancelada'));
            expect(() => ejecucion.finalizar(cuentaId, new Date())).toThrow(ErrorTransicionEjecucionInvalida);
        });
    });
});
