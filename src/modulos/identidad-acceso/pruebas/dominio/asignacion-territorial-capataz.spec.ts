import { AsignacionTerritorialCapataz } from '../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import {
    TransicionAsignacionTerritorialInvalida,
    EliminacionAsignacionTerritorialNoPermitida,
} from '../../dominio/errores/errores-identidad-acceso';

describe('T01 — Agregado AsignacionTerritorialCapataz (Dominio ACC)', () => {
    const ahora = new Date('2026-11-18T10:00:00Z');
    const propiedadesCreacion = {
        id: 'asig-001',
        empresaId: 'emp-001',
        cuentaEmpresaId: 'cuenta-capataz-001',
        chacraId: 'chacra-001',
        creadoEn: ahora,
        actualizadoEn: ahora,
    };

    it('ACC-ENT-006: se crea inicialmente en estado ACTIVA y con version 1', () => {
        const asignacion = AsignacionTerritorialCapataz.crear(propiedadesCreacion);

        expect(asignacion.id).toBe('asig-001');
        expect(asignacion.empresaId).toBe('emp-001');
        expect(asignacion.cuentaEmpresaId).toBe('cuenta-capataz-001');
        expect(asignacion.chacraId).toBe('chacra-001');
        expect(asignacion.estado).toBe(EstadoAsignacionTerritorial.ACTIVA);
        expect(asignacion.estaActiva()).toBe(true);
        expect(asignacion.version).toBe(1);
        expect(asignacion.creadoEn).toEqual(ahora);
        expect(asignacion.actualizadoEn).toEqual(ahora);
    });

    it('ACC-BR-026: permite inactivar una asignacion ACTIVA incrementando version y actualizando fecha', () => {
        const asignacion = AsignacionTerritorialCapataz.crear(propiedadesCreacion);
        const fechaInactivacion = new Date('2026-11-18T11:00:00Z');

        asignacion.inactivar(fechaInactivacion);

        expect(asignacion.estado).toBe(EstadoAsignacionTerritorial.INACTIVA);
        expect(asignacion.estaActiva()).toBe(false);
        expect(asignacion.version).toBe(2);
        expect(asignacion.actualizadoEn).toEqual(fechaInactivacion);
    });

    it('ACC-BR-026: rechaza inactivar una asignacion que ya esta INACTIVA', () => {
        const asignacion = AsignacionTerritorialCapataz.crear(propiedadesCreacion);
        asignacion.inactivar();

        expect(() => asignacion.inactivar()).toThrow(TransicionAsignacionTerritorialInvalida);
        expect(() => asignacion.inactivar()).toThrow('Solo se puede inactivar una asignación territorial en estado ACTIVA.');
    });

    it('ACC-BR-026: permite reactivar una asignacion INACTIVA incrementando version', () => {
        const asignacion = AsignacionTerritorialCapataz.crear(propiedadesCreacion);
        asignacion.inactivar();

        const fechaReactivacion = new Date('2026-11-18T12:00:00Z');
        asignacion.reactivar(fechaReactivacion);

        expect(asignacion.estado).toBe(EstadoAsignacionTerritorial.ACTIVA);
        expect(asignacion.estaActiva()).toBe(true);
        expect(asignacion.version).toBe(3);
        expect(asignacion.actualizadoEn).toEqual(fechaReactivacion);
    });

    it('ACC-BR-026: rechaza reactivar una asignacion que ya esta ACTIVA', () => {
        const asignacion = AsignacionTerritorialCapataz.crear(propiedadesCreacion);

        expect(() => asignacion.reactivar()).toThrow(TransicionAsignacionTerritorialInvalida);
        expect(() => asignacion.reactivar()).toThrow('Solo se puede reactivar una asignación territorial en estado INACTIVA.');
    });

    it('ACC-BR-027: prohibe la eliminacion fisica de una asignacion territorial', () => {
        const asignacion = AsignacionTerritorialCapataz.crear(propiedadesCreacion);

        expect(() => asignacion.eliminar()).toThrow(EliminacionAsignacionTerritorialNoPermitida);
    });

    it('reconstituye una asignacion existente preservando su estado, version y fechas', () => {
        const asignacion = AsignacionTerritorialCapataz.reconstituir({
            id: 'asig-002',
            empresaId: 'emp-001',
            cuentaEmpresaId: 'cuenta-capataz-001',
            chacraId: 'chacra-002',
            estado: EstadoAsignacionTerritorial.INACTIVA,
            version: 5,
            creadoEn: ahora,
            actualizadoEn: ahora,
        });

        expect(asignacion.id).toBe('asig-002');
        expect(asignacion.estado).toBe(EstadoAsignacionTerritorial.INACTIVA);
        expect(asignacion.version).toBe(5);
        expect(asignacion.estaActiva()).toBe(false);
    });
});
