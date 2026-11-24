import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCampana, OrigenAlcanceCampana, EstadoCicloProductivo } from '../../dominio/enumeraciones';
import { NombreCampana, PeriodoCampana } from '../../dominio/objetos-valor';
import { ErrorCampanaInvalida, ErrorCicloProductivoInvalido } from '../../dominio/errores';
import { Campana } from '../../dominio/agregados/campana';

describe('T03 — Dominio: Agregado Campana, AlcanceCampana y CicloProductivo (CUL-ENT-006, CUL-ENT-007, CUL-ENT-008, CUL-BR-007, CUL-BR-011 a CUL-BR-021)', () => {
    const generarId = () => new IdentificadorUuid(randomUUID());

    it('debe crear una campaña en estado BORRADOR por defecto sin alcances ni ciclos (CUL-BR-011)', () => {
        const id = generarId();
        const empresaId = generarId();
        const campana = Campana.crear({
            id,
            empresaId,
            nombre: NombreCampana.crear('Campaña Yerba 2026/2027'),
            periodo: PeriodoCampana.crear('2026-06-01', '2027-05-31'),
        });

        expect(campana.id.valor).toBe(id.valor);
        expect(campana.empresaId.valor).toBe(empresaId.valor);
        expect(campana.nombre.valor).toBe('Campaña Yerba 2026/2027');
        expect(campana.periodo.fechaInicio).toBe('2026-06-01');
        expect(campana.periodo.fechaFinTentativa).toBe('2027-05-31');
        expect(campana.estado).toBe(EstadoCampana.BORRADOR);
        expect(campana.alcances).toHaveLength(0);
        expect(campana.ciclos).toHaveLength(0);
        expect(campana.estaBorrador()).toBe(true);
    });

    it('debe agregar alcances iniciales en estado BORRADOR evitando duplicados (CUL-BR-012)', () => {
        const campana = Campana.crear({
            id: generarId(),
            empresaId: generarId(),
            nombre: NombreCampana.crear('Campaña 2026'),
            periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
        });

        const lote1 = generarId();
        const imp1 = generarId();
        const lote2 = generarId();

        campana.agregarAlcanceInicial({
            id: generarId(),
            loteId: lote1,
            implantacionId: imp1,
        });

        campana.agregarAlcanceInicial({
            id: generarId(),
            loteId: lote2,
        });

        expect(campana.alcances).toHaveLength(2);
        expect(campana.alcances[0].origen).toBe(OrigenAlcanceCampana.INICIAL);
        expect(campana.alcances[0].implantacionId?.valor).toBe(imp1.valor);
        expect(campana.alcances[1].implantacionId).toBeNull();

        // Duplicado debe ser rechazado
        expect(() => {
            campana.agregarAlcanceInicial({
                id: generarId(),
                loteId: lote1,
                implantacionId: imp1,
            });
        }).toThrow(ErrorCampanaInvalida);
    });

    it('debe rechazar activar una campaña sin alcances configurados (CUL-BR-013)', () => {
        const campana = Campana.crear({
            id: generarId(),
            empresaId: generarId(),
            nombre: NombreCampana.crear('Campaña Vacía'),
            periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
        });

        expect(() => campana.activar()).toThrow(ErrorCampanaInvalida);
    });

    it('debe activar la campaña y materializar automáticamente los ciclos de sus implantaciones (CUL-BR-013, CUL-BR-014)', () => {
        const campana = Campana.crear({
            id: generarId(),
            empresaId: generarId(),
            nombre: NombreCampana.crear('Campaña Activa'),
            periodo: PeriodoCampana.crear('2026-06-01', '2027-05-31'),
        });

        const loteId = generarId();
        const implantacionId = generarId();

        campana.agregarAlcanceInicial({
            id: generarId(),
            loteId,
            implantacionId,
        });

        campana.activar();

        expect(campana.estado).toBe(EstadoCampana.ACTIVA);
        expect(campana.estaActiva()).toBe(true);
        expect(campana.ciclos).toHaveLength(1);

        const ciclo = campana.ciclos[0];
        expect(ciclo.campanaId.valor).toBe(campana.id.valor);
        expect(ciclo.loteId.valor).toBe(loteId.valor);
        expect(ciclo.implantacionId.valor).toBe(implantacionId.valor);
        expect(ciclo.estado).toBe(EstadoCicloProductivo.ACTIVO);
        expect(ciclo.fechaInicio).toBe('2026-06-01');
        expect(ciclo.fechaFin).toBeNull();
    });

    it('debe permitir ampliar alcance durante campaña activa y materializar ciclo para nueva implantación (CUL-BR-015)', () => {
        const campana = Campana.crear({
            id: generarId(),
            empresaId: generarId(),
            nombre: NombreCampana.crear('Campaña Con Ampliación'),
            periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
        });

        const lote1 = generarId();
        const imp1 = generarId();
        campana.agregarAlcanceInicial({
            id: generarId(),
            loteId: lote1,
            implantacionId: imp1,
        });
        campana.activar();

        const lote2 = generarId();
        const imp2 = generarId();
        campana.ampliarAlcance({
            id: generarId(),
            loteId: lote2,
            implantacionId: imp2,
            fechaAmpliacion: '2026-03-01',
        });

        expect(campana.alcances).toHaveLength(2);
        expect(campana.alcances[1].origen).toBe(OrigenAlcanceCampana.AMPLIACION);
        expect(campana.ciclos).toHaveLength(2);

        const ciclo2 = campana.ciclos.find((c) => c.implantacionId.valor === imp2.valor);
        expect(ciclo2).toBeDefined();
        expect(ciclo2!.fechaInicio).toBe('2026-03-01');
        expect(ciclo2!.estado).toBe(EstadoCicloProductivo.ACTIVO);
    });

    it('debe rechazar ampliar alcance si la campaña no está ACTIVA (CUL-BR-015, CUL-BR-020)', () => {
        const campana = Campana.crear({
            id: generarId(),
            empresaId: generarId(),
            nombre: NombreCampana.crear('Campaña Borrador'),
            periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
        });

        expect(() => {
            campana.ampliarAlcance({
                id: generarId(),
                loteId: generarId(),
                implantacionId: generarId(),
                fechaAmpliacion: '2026-02-01',
            });
        }).toThrow(ErrorCampanaInvalida);
    });

    it('debe permitir finalizar individualmente un ciclo productivo activo (CUL-BR-019)', () => {
        const campana = Campana.crear({
            id: generarId(),
            empresaId: generarId(),
            nombre: NombreCampana.crear('Campaña Ciclo Parcial'),
            periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
        });

        const impId = generarId();
        campana.agregarAlcanceInicial({
            id: generarId(),
            loteId: generarId(),
            implantacionId: impId,
        });
        campana.activar();

        const ciclo = campana.ciclos[0];
        campana.finalizarCiclo({
            cicloId: ciclo.id,
            fechaFin: '2026-08-30',
            motivo: 'Cosecha anticipada completada',
        });

        expect(ciclo.estado).toBe(EstadoCicloProductivo.FINALIZADO);
        expect(ciclo.fechaFin).toBe('2026-08-30');
        expect(ciclo.motivoFinalizacion).toBe('Cosecha anticipada completada');

        // Finalizar nuevamente debe fallar
        expect(() => {
            campana.finalizarCiclo({
                cicloId: ciclo.id,
                fechaFin: '2026-09-01',
            });
        }).toThrow(ErrorCicloProductivoInvalido);
    });

    it('debe cerrar la campaña y finalizar automáticamente los ciclos que queden activos (CUL-BR-017)', () => {
        const campana = Campana.crear({
            id: generarId(),
            empresaId: generarId(),
            nombre: NombreCampana.crear('Campaña A Cerrar'),
            periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
        });

        campana.agregarAlcanceInicial({
            id: generarId(),
            loteId: generarId(),
            implantacionId: generarId(),
        });
        campana.activar();

        campana.cerrar({
            fechaCierre: '2026-12-15',
        });

        expect(campana.estado).toBe(EstadoCampana.CERRADA);
        expect(campana.estaCerrada()).toBe(true);
        expect(campana.periodo.fechaFinReal).toBe('2026-12-15');

        expect(campana.ciclos[0].estado).toBe(EstadoCicloProductivo.FINALIZADO);
        expect(campana.ciclos[0].fechaFin).toBe('2026-12-15');
    });

    it('debe permitir reabrir una campaña cerrada bajo justificación (CUL-BR-018)', () => {
        const campana = Campana.crear({
            id: generarId(),
            empresaId: generarId(),
            nombre: NombreCampana.crear('Campaña Reabierta'),
            periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
        });

        campana.agregarAlcanceInicial({
            id: generarId(),
            loteId: generarId(),
            implantacionId: generarId(),
        });
        campana.activar();
        campana.cerrar({ fechaCierre: '2026-12-15' });

        campana.reabrir({
            motivo: 'Corrección de partes de cosecha pendientes de imputación contable',
        });

        expect(campana.estado).toBe(EstadoCampana.ACTIVA);
        expect(campana.estaActiva()).toBe(true);
        expect(campana.periodo.fechaFinReal).toBeNull();
    });

    it('debe rechazar reabrir sin motivo o reabrir una campaña que no está cerrada (CUL-BR-018)', () => {
        const campana = Campana.crear({
            id: generarId(),
            empresaId: generarId(),
            nombre: NombreCampana.crear('Campaña No Cerrada'),
            periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
        });

        expect(() => campana.reabrir({ motivo: 'Prueba' })).toThrow(ErrorCampanaInvalida);
    });
});
