import { EjecucionLabor } from '../../dominio/entidades/ejecucion-labor.entidad';
import { ParticipacionLabor } from '../../dominio/entidades/participacion-labor.entidad';
import { ConsumoLabor } from '../../dominio/entidades/consumo-labor.entidad';
import { PorcentajeOperativo } from '../../dominio/objetos-valor/porcentaje-operativo.vo';
import { MotivoCorreccion } from '../../dominio/objetos-valor/motivo-correccion.vo';
import { MotivoAnulacion } from '../../dominio/objetos-valor/motivo-anulacion.vo';
import { EstadoEjecucionLabor, EstadoVersionEjecucion } from '../../dominio/enumeraciones';
import {
    ErrorConfirmacionInvalida,
    ErrorCorreccionInvalida,
    ErrorAnulacionInvalida,
    ErrorVersionInvalida,
    ErrorHechoConfirmadoInmutable,
} from '../../dominio/errores/errores-labores';

describe('T02 - Confirmación, Corrección Versionada y Anulación en Dominio (PLAN-LAB-0004)', () => {
    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const campaniaId = '018f3a2b-8c6e-7000-8000-000000000002';
    const tipoLaborId = '018f3a2b-8c6e-7000-8000-000000000003';
    const cuentaAdminId = '018f3a2b-8c6e-7000-8000-000000000091';
    const empleadoId = '018f3a2b-8c6e-7000-8000-000000000020';

    let ejecucion: EjecucionLabor;

    beforeEach(() => {
        ejecucion = EjecucionLabor.crear({
            empresaId,
            campaniaId,
            tipoLaborId,
            inicioReal: new Date('2026-11-27T08:00:00.000Z'),
            creadaPorCuentaId: cuentaAdminId,
        });

        const part = ParticipacionLabor.crear({
            empresaId,
            versionEjecucionId: ejecucion.versionActual.id,
            empleadoId,
            porcentajeOperativo: new PorcentajeOperativo(100),
            intervalos: [],
        });
        ejecucion.agregarParticipaciones([part]);
    });

    describe('Confirmar Ejecución (LAB-UC-009 / LAB-BR-024)', () => {
        it('debe rechazar confirmación si la ejecución está EN_CURSO', () => {
            expect(() => ejecucion.confirmar(cuentaAdminId)).toThrow(ErrorConfirmacionInvalida);
        });

        it('debe confirmar exitosamente una ejecución FINALIZADA', () => {
            ejecucion.finalizar(cuentaAdminId, new Date('2026-11-27T17:00:00.000Z'));
            ejecucion.confirmar(cuentaAdminId);

            expect(ejecucion.estado).toBe(EstadoEjecucionLabor.CONFIRMADA);
            expect(ejecucion.versionActual.estadoVersion).toBe(EstadoVersionEjecucion.CONFIRMADA);
            expect(ejecucion.versionActual.confirmadaPorCuentaId).toBe(cuentaAdminId);
            expect(ejecucion.versionActual.confirmadaEn).toBeDefined();
        });

        it('debe rechazar re-confirmar una ejecución ya CONFIRMADA', () => {
            ejecucion.finalizar(cuentaAdminId, new Date('2026-11-27T17:00:00.000Z'));
            ejecucion.confirmar(cuentaAdminId);

            expect(() => ejecucion.confirmar(cuentaAdminId)).toThrow(ErrorConfirmacionInvalida);
        });

        it('debe proteger la inmutabilidad de la versión confirmada (LAB-BR-025)', () => {
            ejecucion.finalizar(cuentaAdminId, new Date('2026-11-27T17:00:00.000Z'));
            ejecucion.confirmar(cuentaAdminId);

            expect(() => ejecucion.versionActual.actualizarDatosOperativos({ notas: 'Modificación no permitida' })).toThrow(
                ErrorHechoConfirmadoInmutable,
            );
        });
    });

    describe('Corrección Versionada (LAB-UC-010 / LAB-BR-025)', () => {
        beforeEach(() => {
            ejecucion.finalizar(cuentaAdminId, new Date('2026-11-27T17:00:00.000Z'));
            ejecucion.confirmar(cuentaAdminId);
        });

        it('debe preparar una nueva versión en EN_PREPARACION clonando los datos de la versión 1', () => {
            const motivo = new MotivoCorreccion('Se omitió declarar consumo de combustible');
            const v2 = ejecucion.prepararCorreccion(cuentaAdminId, motivo);

            expect(v2.numero).toBe(2);
            expect(v2.versionAnteriorId).toBe(ejecucion.versionActual.id);
            expect(v2.estadoVersion).toBe(EstadoVersionEjecucion.EN_PREPARACION);
            expect(v2.motivoCambio).toBe('Se omitió declarar consumo de combustible');
            expect(v2.participaciones).toHaveLength(1);
            expect(ejecucion.versionEnPreparacion).toBe(v2);
        });

        it('debe rechazar preparar una corrección si ya existe otra en preparación', () => {
            const motivo = new MotivoCorreccion('Primera corrección');
            ejecucion.prepararCorreccion(cuentaAdminId, motivo);

            const motivo2 = new MotivoCorreccion('Segunda corrección simultánea');
            expect(() => ejecucion.prepararCorreccion(cuentaAdminId, motivo2)).toThrow(ErrorVersionInvalida);
        });

        it('debe confirmar la corrección pasando v1 a SUSTITUIDA y v2 a CONFIRMADA (atómico)', () => {
            const motivo = new MotivoCorreccion('Ajuste de hectáreas');
            const v2 = ejecucion.prepararCorreccion(cuentaAdminId, motivo);

            // Modificar la versión en preparación
            v2.actualizarDatosOperativos({ superficieReal: 15.5 });

            // Confirmar corrección
            ejecucion.confirmarCorreccion(cuentaAdminId);

            const v1 = ejecucion.obtenerVersion(1);
            expect(v1?.estadoVersion).toBe(EstadoVersionEjecucion.SUSTITUIDA);
            expect(v2.estadoVersion).toBe(EstadoVersionEjecucion.CONFIRMADA);
            expect(ejecucion.versionActualNumero).toBe(2);
            expect(ejecucion.versionActual.id).toBe(v2.id);
            expect(ejecucion.versionActual.superficieReal).toBe(15.5);
            expect(ejecucion.versionEnPreparacion).toBeNull();
        });
    });

    describe('Anulación de Ejecución (LAB-UC-010 / LAB-BR-026)', () => {
        beforeEach(() => {
            ejecucion.finalizar(cuentaAdminId, new Date('2026-11-27T17:00:00.000Z'));
            ejecucion.confirmar(cuentaAdminId);
        });

        it('debe anular una ejecución confirmada con motivo obligatorio', () => {
            const motivo = new MotivoAnulacion('Trabajo cargado por error en lote equivocado');
            ejecucion.anular(cuentaAdminId, motivo);

            expect(ejecucion.estado).toBe(EstadoEjecucionLabor.ANULADA);
            expect(ejecucion.versionActual.estadoVersion).toBe(EstadoVersionEjecucion.ANULADA);
            expect(ejecucion.motivoAnulacion?.valor).toBe('Trabajo cargado por error en lote equivocado');
        });

        it('debe rechazar anular si la ejecución no está confirmada', () => {
            const ejecucionBorrador = EjecucionLabor.crear({
                empresaId,
                campaniaId,
                tipoLaborId,
                inicioReal: new Date(),
                creadaPorCuentaId: cuentaAdminId,
            });

            const motivo = new MotivoAnulacion('Motivo');
            expect(() => ejecucionBorrador.anular(cuentaAdminId, motivo)).toThrow(ErrorAnulacionInvalida);
        });
    });
});
