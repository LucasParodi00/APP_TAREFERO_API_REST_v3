import { OrdenLabor } from '../../dominio/entidades/orden-labor.entidad';
import { AsignacionOrden } from '../../dominio/entidades/asignacion-orden.entidad';
import { EvidenciaLabor } from '../../dominio/entidades/evidencia-labor.entidad';
import { AlcanceCuantificado } from '../../dominio/objetos-valor/alcance-cuantificado.vo';
import { MotivoCancelacion } from '../../dominio/objetos-valor/motivo-cancelacion.vo';
import { EstadoOrdenLabor, PrioridadOrdenLabor, TipoAsignacionOrden, TipoEvidenciaLabor } from '../../dominio/enumeraciones';
import {
    ErrorTenantInvalido,
    ErrorTransicionOrdenInvalida,
    ErrorCancelacionInvalida,
    ErrorAsignacionInvalida,
} from '../../dominio/errores/errores-labores';

describe('PLAN-LAB-0002 - T03: Entidades y Raíz OrdenLabor (Dominio)', () => {
    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const campaniaId = '018f3a2b-8c6e-7000-8000-000000000002';
    const tipoLaborId = '018f3a2b-8c6e-7000-8000-000000000003';
    const cuentaId = '018f3a2b-8c6e-7000-8000-000000000004';
    const empleadoId = '018f3a2b-8c6e-7000-8000-000000000005';
    const cuadrillaId = '018f3a2b-8c6e-7000-8000-000000000006';
    const archivoId = '018f3a2b-8c6e-7000-8000-000000000007';

    describe('AsignacionOrden', () => {
        it('debe crear una asignación de tipo EMPLEADO válida', () => {
            const asig = AsignacionOrden.crear({
                empresaId,
                tipoAsignacion: TipoAsignacionOrden.EMPLEADO,
                empleadoId,
            });
            expect(asig.id).toBeDefined();
            expect(asig.tipoAsignacion).toBe(TipoAsignacionOrden.EMPLEADO);
            expect(asig.empleadoId).toBe(empleadoId);
            expect(asig.cuadrillaId).toBeNull();
        });

        it('debe crear una asignación de tipo CUADRILLA válida', () => {
            const asig = AsignacionOrden.crear({
                empresaId,
                tipoAsignacion: TipoAsignacionOrden.CUADRILLA,
                cuadrillaId,
            });
            expect(asig.id).toBeDefined();
            expect(asig.tipoAsignacion).toBe(TipoAsignacionOrden.CUADRILLA);
            expect(asig.cuadrillaId).toBe(cuadrillaId);
            expect(asig.empleadoId).toBeNull();
        });

        it('debe rechazar si falta la referencia correspondiente al tipo de asignación', () => {
            expect(() =>
                AsignacionOrden.crear({
                    empresaId,
                    tipoAsignacion: TipoAsignacionOrden.EMPLEADO,
                    empleadoId: null,
                }),
            ).toThrow(ErrorAsignacionInvalida);

            expect(() =>
                AsignacionOrden.crear({
                    empresaId,
                    tipoAsignacion: TipoAsignacionOrden.CUADRILLA,
                    cuadrillaId: null,
                }),
            ).toThrow(ErrorAsignacionInvalida);
        });
    });

    describe('EvidenciaLabor', () => {
        it('debe crear una evidencia con archivoId y tipo válidos', () => {
            const ev = EvidenciaLabor.crear({
                empresaId,
                archivoId,
                tipo: TipoEvidenciaLabor.FOTO,
                descripcion: 'Foto de malezas previa a la labor',
            });
            expect(ev.id).toBeDefined();
            expect(ev.archivoId).toBe(archivoId);
            expect(ev.tipo).toBe(TipoEvidenciaLabor.FOTO);
        });
    });

    describe('OrdenLabor (Agregado)', () => {
        const ahora = new Date();
        const manana = new Date(ahora.getTime() + 86400000);

        it('debe crear una Orden en estado BORRADOR con versión 1', () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                chacraId: '018f3a2b-8c6e-7000-8000-000000000010',
                loteId: '018f3a2b-8c6e-7000-8000-000000000011',
                inicioPrevisto: ahora,
                finPrevisto: manana,
                alcanceCuantificado: new AlcanceCuantificado({ superficieEstimadaHectareas: 5.0 }),
                notas: 'Trabajo matutino',
                prioridad: PrioridadOrdenLabor.MEDIA,
                creadaPorCuentaId: cuentaId,
            });

            expect(orden.id).toBeDefined();
            expect(orden.estado).toBe(EstadoOrdenLabor.BORRADOR);
            expect(orden.version).toBe(1);
            expect(orden.campaniaId).toBe(campaniaId);
            expect(orden.tipoLaborId).toBe(tipoLaborId);
            expect(orden.asignaciones).toHaveLength(0);
        });

        it('debe rechazar empresaId inválida con ErrorTenantInvalido', () => {
            expect(() =>
                OrdenLabor.crear({
                    empresaId: '',
                    campaniaId,
                    tipoLaborId,
                    inicioPrevisto: ahora,
                    prioridad: PrioridadOrdenLabor.MEDIA,
                    creadaPorCuentaId: cuentaId,
                }),
            ).toThrow(ErrorTenantInvalido);
        });

        it('debe rechazar si finPrevisto es anterior a inicioPrevisto', () => {
            const ayer = new Date(ahora.getTime() - 86400000);
            expect(() =>
                OrdenLabor.crear({
                    empresaId,
                    campaniaId,
                    tipoLaborId,
                    inicioPrevisto: ahora,
                    finPrevisto: ayer,
                    prioridad: PrioridadOrdenLabor.MEDIA,
                    creadaPorCuentaId: cuentaId,
                }),
            ).toThrow();
        });

        it('debe transicionar de BORRADOR a PLANIFICADA', () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioPrevisto: ahora,
                prioridad: PrioridadOrdenLabor.MEDIA,
                creadaPorCuentaId: cuentaId,
            });

            orden.planificar();
            expect(orden.estado).toBe(EstadoOrdenLabor.PLANIFICADA);
            expect(orden.version).toBe(2);
        });

        it('debe transicionar de PLANIFICADA a COMPLETADA', () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioPrevisto: ahora,
                prioridad: PrioridadOrdenLabor.MEDIA,
                creadaPorCuentaId: cuentaId,
            });

            orden.planificar();
            orden.completar();
            expect(orden.estado).toBe(EstadoOrdenLabor.COMPLETADA);
            expect(orden.version).toBe(3);
        });

        it('debe cancelar con motivo obligatorio en estado BORRADOR o PLANIFICADA (LAB-BR-009)', () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioPrevisto: ahora,
                prioridad: PrioridadOrdenLabor.MEDIA,
                creadaPorCuentaId: cuentaId,
            });

            orden.planificar();
            const motivo = new MotivoCancelacion('Lluvias persistentes en la zona');
            orden.cancelar(motivo);

            expect(orden.estado).toBe(EstadoOrdenLabor.CANCELADA);
            expect(orden.motivoCancelacion?.valor).toBe('Lluvias persistentes en la zona');
            expect(orden.version).toBe(3);
        });

        it('debe rechazar transicionar a COMPLETADA si ya está CANCELADA', () => {
            const orden = OrdenLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioPrevisto: ahora,
                prioridad: PrioridadOrdenLabor.MEDIA,
                creadaPorCuentaId: cuentaId,
            });

            orden.cancelar(new MotivoCancelacion('Cancelado'));
            expect(() => orden.completar()).toThrow(ErrorTransicionOrdenInvalida);
        });
    });
});
