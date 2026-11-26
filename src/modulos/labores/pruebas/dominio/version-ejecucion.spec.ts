import { VersionEjecucion } from '../../dominio/entidades/version-ejecucion.entidad';
import { ParticipacionLabor } from '../../dominio/entidades/participacion-labor.entidad';
import { IntervaloParticipacion } from '../../dominio/entidades/intervalo-participacion.entidad';
import { ConsumoLabor } from '../../dominio/entidades/consumo-labor.entidad';
import { IntervaloTiempo } from '../../dominio/objetos-valor/intervalo-tiempo.vo';
import { PorcentajeOperativo } from '../../dominio/objetos-valor/porcentaje-operativo.vo';
import { CantidadIndividual } from '../../dominio/objetos-valor/cantidad-individual.vo';
import { EstadoVersionEjecucion, EstadoConsumoLabor } from '../../dominio/enumeraciones';
import { ErrorIntervaloSuperpuesto, ErrorConsumoInvalido, ErrorTenantInvalido } from '../../dominio/errores/errores-labores';

describe('PLAN-LAB-0003 - T02: Entidades hijas y VersionEjecucion (Dominio)', () => {
    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const empleadoId = '018f3a2b-8c6e-7000-8000-000000000005';
    const articuloId = '018f3a2b-8c6e-7000-8000-000000000021';
    const almacenId = '018f3a2b-8c6e-7000-8000-000000000022';
    const unidadId = '018f3a2b-8c6e-7000-8000-000000000023';

    describe('IntervaloParticipacion', () => {
        it('debe encapsular un intervalo de tiempo', () => {
            const t1 = new Date('2026-11-25T08:00:00Z');
            const t2 = new Date('2026-11-25T12:00:00Z');
            const intervalo = new IntervaloParticipacion({
                intervalo: new IntervaloTiempo(t1, t2),
            });
            expect(intervalo.id).toBeDefined();
            expect(intervalo.horas()).toBe(4);
        });
    });

    describe('ParticipacionLabor', () => {
        const t1 = new Date('2026-11-25T08:00:00Z');
        const t2 = new Date('2026-11-25T12:00:00Z');
        const t3 = new Date('2026-11-25T13:00:00Z');
        const t4 = new Date('2026-11-25T17:00:00Z');

        it('debe registrar un participante con intervalos válidos', () => {
            const p = ParticipacionLabor.crear({
                empresaId,
                empleadoId,
                porcentajeOperativo: new PorcentajeOperativo(100),
                cantidadIndividual: new CantidadIndividual(25.5, unidadId),
                intervalos: [
                    new IntervaloParticipacion({ intervalo: new IntervaloTiempo(t1, t2) }),
                    new IntervaloParticipacion({ intervalo: new IntervaloTiempo(t3, t4) }),
                ],
            });

            expect(p.id).toBeDefined();
            expect(p.empleadoId).toBe(empleadoId);
            expect(p.totalHoras()).toBe(8);
            expect(p.porcentajeOperativo?.valor).toBe(100);
            expect(p.cantidadIndividual?.cantidad).toBe(25.5);
        });

        it('debe rechazar intervalos superpuestos para el mismo participante (LAB-BR-013)', () => {
            const int1 = new IntervaloParticipacion({ intervalo: new IntervaloTiempo(t1, t3) });
            const int2 = new IntervaloParticipacion({ intervalo: new IntervaloTiempo(t2, t4) });

            expect(() =>
                ParticipacionLabor.crear({
                    empresaId,
                    empleadoId,
                    intervalos: [int1, int2],
                }),
            ).toThrow(ErrorIntervaloSuperpuesto);
        });
    });

    describe('ConsumoLabor', () => {
        it('debe crear un consumo declarado con cantidad positiva', () => {
            const c = ConsumoLabor.crear({
                empresaId,
                articuloId,
                almacenId,
                unidadId,
                cantidad: 5.5,
            });

            expect(c.id).toBeDefined();
            expect(c.estado).toBe(EstadoConsumoLabor.DECLARADO);
            expect(c.cantidad).toBe(5.5);
        });

        it('debe rechazar cantidad menor o igual a cero', () => {
            expect(() =>
                ConsumoLabor.crear({
                    empresaId,
                    articuloId,
                    almacenId,
                    unidadId,
                    cantidad: 0,
                }),
            ).toThrow(ErrorConsumoInvalido);
        });
    });

    describe('VersionEjecucion', () => {
        const ahora = new Date('2026-11-25T08:00:00Z');

        it('debe inicializar la versión 1 en estado EN_PREPARACION', () => {
            const v = VersionEjecucion.crearInicial({
                empresaId,
                inicioReal: ahora,
                chacraId: '018f3a2b-8c6e-7000-8000-000000000010',
                loteId: '018f3a2b-8c6e-7000-8000-000000000011',
            });

            expect(v.id).toBeDefined();
            expect(v.numero).toBe(1);
            expect(v.estadoVersion).toBe(EstadoVersionEjecucion.EN_PREPARACION);
            expect(v.participaciones).toHaveLength(0);
            expect(v.consumos).toHaveLength(0);
        });

        it('debe validar empresaId con ErrorTenantInvalido', () => {
            expect(() =>
                VersionEjecucion.crearInicial({
                    empresaId: '',
                    inicioReal: ahora,
                }),
            ).toThrow(ErrorTenantInvalido);
        });
    });
});
