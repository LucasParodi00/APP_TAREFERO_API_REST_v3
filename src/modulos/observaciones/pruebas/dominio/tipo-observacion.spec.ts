import { TipoObservacion, ParametrosCrearTipoObservacion } from '../../dominio/agregados/tipo-observacion';
import { EstadoTipoObservacion, ClasificacionTipoObservacion } from '../../dominio/enumeraciones';
import {
    ErrorTipoObservacionInvalido,
    ErrorTransicionTipoObservacionInvalida,
} from '../../dominio/errores/errores-observaciones';

describe('TipoObservacion (Dominio - OBS-ENT-002, OBS-BR-006, OBS-BR-007)', () => {
    const ahora = new Date('2026-11-20T10:00:00Z');
    const paramsValidos: ParametrosCrearTipoObservacion = {
        id: '019349c8-0000-7000-8000-000000000001',
        empresaId: '019349c8-0000-7000-8000-000000000099',
        nombre: 'Corte de alambrado',
        descripcion: 'Daño o rotura en el alambrado perimetral',
        clasificacion: ClasificacionTipoObservacion.GENERAL,
        creadoEn: ahora,
    };

    describe('Creación de TipoObservacion', () => {
        it('debe crear un TipoObservacion con estado ACTIVO por defecto', () => {
            const tipo = TipoObservacion.crear(paramsValidos);

            expect(tipo.id).toBe(paramsValidos.id);
            expect(tipo.empresaId).toBe(paramsValidos.empresaId);
            expect(tipo.nombre).toBe('Corte de alambrado');
            expect(tipo.descripcion).toBe('Daño o rotura en el alambrado perimetral');
            expect(tipo.clasificacion).toBe(ClasificacionTipoObservacion.GENERAL);
            expect(tipo.estado).toBe(EstadoTipoObservacion.ACTIVO);
            expect(tipo.estaActivo()).toBe(true);
            expect(tipo.creadoEn).toEqual(ahora);
            expect(tipo.actualizadoEn).toEqual(ahora);
        });

        it('debe rechazar nombres vacíos o que contengan solo espacios', () => {
            expect(() =>
                TipoObservacion.crear({
                    ...paramsValidos,
                    nombre: '   ',
                }),
            ).toThrow(ErrorTipoObservacionInvalido);
        });

        it('debe rechazar nombres que superen los 100 caracteres', () => {
            expect(() =>
                TipoObservacion.crear({
                    ...paramsValidos,
                    nombre: 'A'.repeat(101),
                }),
            ).toThrow(ErrorTipoObservacionInvalido);
        });

        it('debe rechazar descripciones que superen los 500 caracteres', () => {
            expect(() =>
                TipoObservacion.crear({
                    ...paramsValidos,
                    descripcion: 'D'.repeat(501),
                }),
            ).toThrow(ErrorTipoObservacionInvalido);
        });

        it('debe rechazar empresaId inválido o vacío', () => {
            expect(() =>
                TipoObservacion.crear({
                    ...paramsValidos,
                    empresaId: '',
                }),
            ).toThrow(ErrorTipoObservacionInvalido);
        });
    });

    describe('Modificación de TipoObservacion', () => {
        it('debe actualizar nombre y descripción conservando los demás atributos', () => {
            const tipo = TipoObservacion.crear(paramsValidos);
            const fechaMod = new Date('2026-11-20T11:00:00Z');

            tipo.modificar('Rotura de alambrado mayor', 'Requiere intervención con postes', fechaMod);

            expect(tipo.nombre).toBe('Rotura de alambrado mayor');
            expect(tipo.descripcion).toBe('Requiere intervención con postes');
            expect(tipo.actualizadoEn).toEqual(fechaMod);
        });

        it('debe rechazar modificación con nombre inválido', () => {
            const tipo = TipoObservacion.crear(paramsValidos);
            expect(() => tipo.modificar('', null, new Date())).toThrow(ErrorTipoObservacionInvalido);
        });
    });

    describe('Ciclo de vida: Inactivación y Reactivación (OBS-BR-007)', () => {
        it('debe inactivar un tipo ACTIVO', () => {
            const tipo = TipoObservacion.crear(paramsValidos);
            const fechaInactivacion = new Date('2026-11-20T12:00:00Z');

            tipo.inactivar(fechaInactivacion);

            expect(tipo.estado).toBe(EstadoTipoObservacion.INACTIVO);
            expect(tipo.estaActivo()).toBe(false);
            expect(tipo.actualizadoEn).toEqual(fechaInactivacion);
        });

        it('debe lanzar error al intentar inactivar un tipo que ya está INACTIVO', () => {
            const tipo = TipoObservacion.crear(paramsValidos);
            tipo.inactivar(new Date());

            expect(() => tipo.inactivar(new Date())).toThrow(ErrorTransicionTipoObservacionInvalida);
        });

        it('debe reactivar un tipo INACTIVO', () => {
            const tipo = TipoObservacion.crear(paramsValidos);
            tipo.inactivar(new Date('2026-11-20T12:00:00Z'));

            const fechaReactivacion = new Date('2026-11-20T13:00:00Z');
            tipo.reactivar(fechaReactivacion);

            expect(tipo.estado).toBe(EstadoTipoObservacion.ACTIVO);
            expect(tipo.estaActivo()).toBe(true);
            expect(tipo.actualizadoEn).toEqual(fechaReactivacion);
        });

        it('debe lanzar error al reactivar un tipo que ya está ACTIVO', () => {
            const tipo = TipoObservacion.crear(paramsValidos);
            expect(() => tipo.reactivar(new Date())).toThrow(ErrorTransicionTipoObservacionInvalida);
        });
    });

    describe('Pertenencia a Empresa (OBS-BR-006)', () => {
        it('debe verificar si pertenece a una empresa dada', () => {
            const tipo = TipoObservacion.crear(paramsValidos);

            expect(tipo.perteneceAEmpresa(paramsValidos.empresaId)).toBe(true);
            expect(tipo.perteneceAEmpresa('019349c8-0000-7000-8000-999999999999')).toBe(false);
        });
    });
});
