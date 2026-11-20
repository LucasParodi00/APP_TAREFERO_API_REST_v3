import { TipoObservacion } from '../../dominio/agregados/tipo-observacion';
import { Observacion } from '../../dominio/agregados/observacion';
import { EvidenciaObservacion } from '../../dominio/entidades/evidencia-observacion';
import { PuntoGeografico } from '../../dominio/objetos-valor/punto-geografico.vo';
import {
    ClasificacionTipoObservacion,
    EstadoTipoObservacion,
    EstadoObservacion,
    UrgenciaObservacion,
} from '../../dominio/enumeraciones';
import {
    MapeadorTipoObservacionTypeOrm,
    MapeadorObservacionTypeOrm,
    MapeadorEvidenciaObservacionTypeOrm,
} from '../../infraestructura/persistencia/mapeadores';
import { TipoObservacionTypeOrmEntity } from '../../infraestructura/persistencia/tipo-observacion.typeorm-entity';
import { ObservacionTypeOrmEntity } from '../../infraestructura/persistencia/observacion.typeorm-entity';
import { EvidenciaObservacionTypeOrmEntity } from '../../infraestructura/persistencia/evidencia-observacion.typeorm-entity';

describe('Mapeadores TypeORM (OBS-ENT-002, OBS-ENT-003, OBS-ENT-007)', () => {
    const ahora = new Date('2026-11-20T10:00:00Z');
    const empresaId = '019349c8-0000-7000-8000-000000000001';
    const cuentaId = '019349c8-0000-7000-8000-000000000010';

    describe('MapeadorTipoObservacionTypeOrm', () => {
        it('debe mapear dominio a persistencia y viceversa', () => {
            const tipo = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId,
                nombre: 'Desborde de agua',
                descripcion: 'Acumulación en cabecera',
                clasificacion: ClasificacionTipoObservacion.GENERAL,
                creadoEn: ahora,
            });

            const entity = MapeadorTipoObservacionTypeOrm.aPersistencia(tipo);
            expect(entity.id).toBe(tipo.id);
            expect(entity.empresaId).toBe(empresaId);
            expect(entity.nombre).toBe('Desborde de agua');
            expect(entity.estado).toBe(EstadoTipoObservacion.ACTIVO);

            const recuperado = MapeadorTipoObservacionTypeOrm.aDominio(entity);
            expect(recuperado.id).toBe(tipo.id);
            expect(recuperado.nombre).toBe('Desborde de agua');
            expect(recuperado.estaActivo()).toBe(true);
        });
    });

    describe('MapeadorEvidenciaObservacionTypeOrm', () => {
        it('debe mapear evidencia a persistencia y viceversa', () => {
            const evidencia = EvidenciaObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000301',
                empresaId,
                observacionId: '019349c8-0000-7000-8000-000000000201',
                archivoId: '019349c8-0000-7000-8000-000000000401',
                descripcion: 'Foto del caño',
                vinculadoPorCuentaId: cuentaId,
                vinculadoEn: ahora,
            });

            const entity = MapeadorEvidenciaObservacionTypeOrm.aPersistencia(evidencia);
            expect(entity.id).toBe(evidencia.id);
            expect(entity.archivoId).toBe('019349c8-0000-7000-8000-000000000401');

            const recuperada = MapeadorEvidenciaObservacionTypeOrm.aDominio(entity);
            expect(recuperada.id).toBe(evidencia.id);
            expect(recuperada.descripcion).toBe('Foto del caño');
        });
    });

    describe('MapeadorObservacionTypeOrm', () => {
        it('debe mapear observación con punto geográfico y evidencias', () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000201',
                empresaId,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Corte de cable en poste 12',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaId,
                puntoGeografico: PuntoGeografico.crear(-27.35, -55.85),
                creadoEn: ahora,
            });

            const evidencia = EvidenciaObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000301',
                empresaId,
                observacionId: obs.id,
                archivoId: '019349c8-0000-7000-8000-000000000401',
                vinculadoPorCuentaId: cuentaId,
            });
            obs.adjuntarEvidencia(evidencia);

            const entity = MapeadorObservacionTypeOrm.aPersistencia(obs);
            expect(entity.id).toBe(obs.id);
            expect(entity.nota).toBe('Corte de cable en poste 12');
            expect(entity.urgencia).toBe('ALTA');
            expect(entity.puntoGeografico).toEqual({
                type: 'Point',
                coordinates: [-55.85, -27.35],
            });

            const evEntity = MapeadorEvidenciaObservacionTypeOrm.aPersistencia(evidencia);
            const recuperada = MapeadorObservacionTypeOrm.aDominio(entity, [evEntity]);

            expect(recuperada.id).toBe(obs.id);
            expect(recuperada.puntoGeografico?.latitud).toBe(-27.35);
            expect(recuperada.puntoGeografico?.longitud).toBe(-55.85);
            expect(recuperada.evidencias).toHaveLength(1);
        });
    });
});
