/* eslint-disable @typescript-eslint/unbound-method */
import { Reflector } from '@nestjs/core';
import { RequierePermiso, PERMISOS_REQUERIDOS_KEY } from '../../presentacion/decoradores/requiere-permiso.decorador';

describe('Presentación Común — Decorador @RequierePermiso (T01)', () => {
    const reflector = new Reflector();

    it('debe tener como constante de clave de metadatos permisosRequeridos', () => {
        expect(PERMISOS_REQUERIDOS_KEY).toBe('permisosRequeridos');
    });

    it('debe asociar los permisos especificados como metadatos en un método', () => {
        class ControladorPrueba {
            @RequierePermiso('ACC_UC_001', 'ACC_UC_002')
            metodoProtegido(): string {
                return 'ok';
            }
        }

        const instancia = new ControladorPrueba();
        const permisos = reflector.get<string[]>(PERMISOS_REQUERIDOS_KEY, instancia.metodoProtegido);

        expect(permisos).toBeDefined();
        expect(permisos).toEqual(['ACC_UC_001', 'ACC_UC_002']);
    });

    it('debe asociar los permisos especificados como metadatos en una clase', () => {
        @RequierePermiso('ACC_CLASE_GLOBAL')
        class ControladorClasePrueba {}

        const permisos = reflector.get<string[]>(PERMISOS_REQUERIDOS_KEY, ControladorClasePrueba);

        expect(permisos).toBeDefined();
        expect(permisos).toEqual(['ACC_CLASE_GLOBAL']);
    });
});
