import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoImplantacion } from '../../dominio/enumeraciones';
import { SuperficieHectareas, SectorLote, FechaImplantacion } from '../../dominio/objetos-valor';
import { ErrorImplantacionInvalida } from '../../dominio/errores';
import { Implantacion } from '../../dominio/agregados/implantacion';

describe('T02 — Dominio: Agregado Implantacion (CUL-ENT-005, CUL-BR-008, CUL-BR-009, CUL-BR-010)', () => {
    const generarId = () => new IdentificadorUuid(randomUUID());

    it('debe crear y registrar una implantación en estado ACTIVA por defecto', () => {
        const id = generarId();
        const empresaId = generarId();
        const loteId = generarId();
        const cultivoId = generarId();
        const variedadId = generarId();
        const superficie = SuperficieHectareas.crear(12.5);
        const sector = SectorLote.crear('Sector Norte - Parcela 2');
        const fecha = FechaImplantacion.crear('2026-03-15');

        const imp = Implantacion.registrar({
            id,
            empresaId,
            loteId,
            cultivoId,
            variedadId,
            superficieHectareas: superficie,
            sector,
            fechaImplantacion: fecha,
        });

        expect(imp.id.valor).toBe(id.valor);
        expect(imp.empresaId.valor).toBe(empresaId.valor);
        expect(imp.loteId.valor).toBe(loteId.valor);
        expect(imp.cultivoId.valor).toBe(cultivoId.valor);
        expect(imp.variedadId?.valor).toBe(variedadId.valor);
        expect(imp.superficieHectareas.valor).toBe(12.5);
        expect(imp.sector?.valor).toBe('Sector Norte - Parcela 2');
        expect(imp.sector?.normalizado).toBe('sector norte - parcela 2');
        expect(imp.fechaImplantacion.valor).toBe('2026-03-15');
        expect(imp.estado).toBe(EstadoImplantacion.ACTIVA);
        expect(imp.estaActiva()).toBe(true);
        expect(imp.fechaFinalizacion).toBeNull();
        expect(imp.motivoFinalizacion).toBeNull();
    });

    it('debe permitir crear una implantación sin variedad ni sector específicos', () => {
        const imp = Implantacion.registrar({
            id: generarId(),
            empresaId: generarId(),
            loteId: generarId(),
            cultivoId: generarId(),
            superficieHectareas: SuperficieHectareas.crear(5),
            fechaImplantacion: FechaImplantacion.crear('2026-01-10'),
        });

        expect(imp.variedadId).toBeNull();
        expect(imp.sector).toBeNull();
        expect(imp.estaActiva()).toBe(true);
    });

    it('debe finalizar una implantación activa con fecha válida y motivo opcional (CUL-BR-010)', () => {
        const imp = Implantacion.registrar({
            id: generarId(),
            empresaId: generarId(),
            loteId: generarId(),
            cultivoId: generarId(),
            superficieHectareas: SuperficieHectareas.crear(10),
            fechaImplantacion: FechaImplantacion.crear('2025-06-01'),
        });

        imp.finalizar({
            fechaFinalizacion: '2026-06-01',
            motivo: 'Renovación de cuadro productivo por fin de ciclo vegetativo',
        });

        expect(imp.estado).toBe(EstadoImplantacion.FINALIZADA);
        expect(imp.estaActiva()).toBe(false);
        expect(imp.fechaFinalizacion).toBe('2026-06-01');
        expect(imp.motivoFinalizacion).toBe('Renovación de cuadro productivo por fin de ciclo vegetativo');
    });

    it('debe rechazar la finalización si la fecha es anterior a la fecha de implantación (CUL-BR-010)', () => {
        const imp = Implantacion.registrar({
            id: generarId(),
            empresaId: generarId(),
            loteId: generarId(),
            cultivoId: generarId(),
            superficieHectareas: SuperficieHectareas.crear(10),
            fechaImplantacion: FechaImplantacion.crear('2025-06-01'),
        });

        expect(() => {
            imp.finalizar({
                fechaFinalizacion: '2025-05-31',
            });
        }).toThrow(ErrorImplantacionInvalida);
    });

    it('debe rechazar finalizar una implantación que ya fue finalizada (CUL-BR-010)', () => {
        const imp = Implantacion.registrar({
            id: generarId(),
            empresaId: generarId(),
            loteId: generarId(),
            cultivoId: generarId(),
            superficieHectareas: SuperficieHectareas.crear(10),
            fechaImplantacion: FechaImplantacion.crear('2025-06-01'),
        });

        imp.finalizar({
            fechaFinalizacion: '2026-01-01',
        });

        expect(() => {
            imp.finalizar({
                fechaFinalizacion: '2026-02-01',
            });
        }).toThrow(ErrorImplantacionInvalida);
    });

    it('debe reconstituir una implantación con todos sus atributos persistidos', () => {
        const id = generarId();
        const empresaId = generarId();
        const loteId = generarId();
        const cultivoId = generarId();
        const variedadId = generarId();

        const imp = Implantacion.reconstituir({
            id,
            empresaId,
            loteId,
            cultivoId,
            variedadId,
            superficieHectareas: SuperficieHectareas.crear(8),
            sector: SectorLote.crear('Lote 3B'),
            fechaImplantacion: FechaImplantacion.crear('2024-09-01'),
            estado: EstadoImplantacion.FINALIZADA,
            fechaFinalizacion: '2025-10-01',
            motivoFinalizacion: 'Erradicación',
            version: 2,
            creadoEn: new Date('2024-09-01T00:00:00Z'),
            actualizadoEn: new Date('2025-10-01T00:00:00Z'),
        });

        expect(imp.id.valor).toBe(id.valor);
        expect(imp.estado).toBe(EstadoImplantacion.FINALIZADA);
        expect(imp.version).toBe(2);
        expect(imp.fechaFinalizacion).toBe('2025-10-01');
        expect(imp.motivoFinalizacion).toBe('Erradicación');
    });
});
