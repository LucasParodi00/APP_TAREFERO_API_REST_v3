import { derivarPermisos } from '../../aplicacion/servicios/catalogo-permisos';
import { RolCodigo } from '../../dominio/enumeraciones/rol-codigo.enum';

describe('T02 / T01 — Catálogo de Permisos y Emisión de Permisos CUL (PLAN-ACC-0003, D-01, D-02)', () => {
    describe('SUPER_ADMINISTRADOR', () => {
        it('debe recibir CUL-UC-001 y CUL-UC-002 y no recibir CUL-UC-012 ni CUL-UC-013', () => {
            const permisos = derivarPermisos([RolCodigo.SUPER_ADMINISTRADOR]);

            // Permisos CUL emitidos
            expect(permisos).toContain('CUL-UC-001');
            expect(permisos).toContain('CUL-UC-002');

            // Permisos CUL expresamente no emitidos (D-01)
            expect(permisos).not.toContain('CUL-UC-012');
            expect(permisos).not.toContain('CUL-UC-013');

            // Permisos ACC existentes preservados
            expect(permisos).toContain('ACC-UC-001');
            expect(permisos).toContain('ACC-UC-006');
            expect(permisos).toContain('ACC-UC-013');
        });
    });

    describe('ADMINISTRADOR', () => {
        it('debe recibir CUL-UC-002, CUL-UC-012 y CUL-UC-013 y no recibir CUL-UC-001', () => {
            const permisos = derivarPermisos([RolCodigo.ADMINISTRADOR]);

            // Permisos CUL emitidos
            expect(permisos).toContain('CUL-UC-002');
            expect(permisos).toContain('CUL-UC-012');
            expect(permisos).toContain('CUL-UC-013');

            // Permisos CUL expresamente no emitidos (D-01)
            expect(permisos).not.toContain('CUL-UC-001');

            // Permisos ACC existentes preservados
            expect(permisos).toContain('ACC-UC-001');
            expect(permisos).toContain('ACC-UC-013');
            expect(permisos).toContain('ACC-UC-016');
        });
    });

    describe('CAPATAZ', () => {
        it('no debe recibir ninguno de los cuatro permisos CUL de esta entrega', () => {
            const permisos = derivarPermisos([RolCodigo.CAPATAZ]);

            expect(permisos).not.toContain('CUL-UC-001');
            expect(permisos).not.toContain('CUL-UC-002');
            expect(permisos).not.toContain('CUL-UC-012');
            expect(permisos).not.toContain('CUL-UC-013');

            // Conserva sus permisos ACC
            expect(permisos).toContain('ACC-UC-016');
            expect(permisos).toContain('ACC-UC-017');
        });
    });

    describe('EMPLEADO', () => {
        it('no debe recibir ninguno de los cuatro permisos CUL de esta entrega', () => {
            const permisos = derivarPermisos([RolCodigo.EMPLEADO]);

            expect(permisos).not.toContain('CUL-UC-001');
            expect(permisos).not.toContain('CUL-UC-002');
            expect(permisos).not.toContain('CUL-UC-012');
            expect(permisos).not.toContain('CUL-UC-013');

            expect(permisos).toContain('ACC-UC-002');
        });
    });

    describe('Casos especiales de derivación', () => {
        it('debe devolver arreglo vacío si el rol es desconocido o no existe', () => {
            const permisos = derivarPermisos(['ROL_INEXISTENTE', 'OTRO_ROL']);
            expect(permisos).toEqual([]);
        });

        it('debe combinar permisos sin duplicados cuando una cuenta posee múltiples roles', () => {
            const permisos = derivarPermisos([RolCodigo.ADMINISTRADOR, RolCodigo.CAPATAZ]);

            // Posee permisos de ambos
            expect(permisos).toContain('CUL-UC-012');
            expect(permisos).toContain('ACC-UC-017');

            // Sin duplicados
            const uniqueSet = new Set(permisos);
            expect(permisos.length).toBe(uniqueSet.size);
        });

        it('debe manejar lista vacía de roles devolviendo lista vacía', () => {
            expect(derivarPermisos([])).toEqual([]);
        });
    });
});
