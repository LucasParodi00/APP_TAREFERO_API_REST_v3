import { ResolvedorCampaniaLabor, CampanaCandidata } from '../../dominio/servicios/resolvedor-campania-labor.servicio';
import { ErrorCampaniaNoResuelta, ErrorCampaniaAmbigua, ErrorCampaniaInvalida } from '../../dominio/errores/errores-labores';

describe('PLAN-LAB-0002 - T02: ResolvedorCampaniaLabor (Dominio - LAB-BR-028)', () => {
    const campania1: CampanaCandidata = {
        id: '018f3a2b-8c6e-7000-8000-000000000101',
        nombre: 'Campaña Yerba 2026/2027',
        estado: 'ACTIVA',
    };

    const campania2: CampanaCandidata = {
        id: '018f3a2b-8c6e-7000-8000-000000000102',
        nombre: 'Campaña Té 2026',
        estado: 'ACTIVA',
    };

    it('debe resolver automáticamente cuando hay exactamente 1 Campaña ACTIVA compatible', () => {
        const resuelta = ResolvedorCampaniaLabor.resolver({
            campaniasCompatibles: [campania1],
        });
        expect(resuelta).toBe(campania1.id);
    });

    it('debe lanzar ErrorCampaniaNoResuelta cuando no hay ninguna Campaña compatible (LAB-BR-028)', () => {
        expect(() =>
            ResolvedorCampaniaLabor.resolver({
                campaniasCompatibles: [],
            }),
        ).toThrow(ErrorCampaniaNoResuelta);
    });

    it('debe lanzar ErrorCampaniaAmbigua cuando hay múltiples Campañas compatibles y no se especifica desambiguación', () => {
        expect(() =>
            ResolvedorCampaniaLabor.resolver({
                campaniasCompatibles: [campania1, campania2],
            }),
        ).toThrow(ErrorCampaniaAmbigua);
    });

    it('debe resolver la Campaña explícita cuando se aporta desambiguación válida entre las compatibles', () => {
        const resuelta = ResolvedorCampaniaLabor.resolver({
            campaniasCompatibles: [campania1, campania2],
            campaniaIdExcepcional: campania2.id,
        });
        expect(resuelta).toBe(campania2.id);
    });

    it('debe rechazar la Campaña explícita con ErrorCampaniaInvalida si no se encuentra entre las compatibles', () => {
        expect(() =>
            ResolvedorCampaniaLabor.resolver({
                campaniasCompatibles: [campania1],
                campaniaIdExcepcional: '018f3a2b-8c6e-7000-8000-999999999999',
            }),
        ).toThrow(ErrorCampaniaInvalida);
    });
});
