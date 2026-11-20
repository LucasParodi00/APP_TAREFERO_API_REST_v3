import {
    TOKEN_REPOSITORIO_CULTIVOS,
    TOKEN_REPOSITORIO_VARIEDADES,
    TOKEN_REPOSITORIO_PERFILES_CULTIVO,
    TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO,
    TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD,
    TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS,
} from '../../dominio/repositorios';
import {
    TOKEN_CONSULTA_CULTIVOS,
    TOKEN_CONSULTA_VARIEDADES,
    TOKEN_CONSULTA_PERFILES,
    TOKEN_CONSULTA_HABILITACIONES,
    TOKEN_CONSULTA_ESTADOS_FENOLOGICOS,
} from '../../aplicacion/consultas';
import { TOKEN_VERIFICADOR_EMPRESA, TOKEN_VERIFICADOR_LOTE, TOKEN_RESOLVEDOR_UNIDAD } from '../../aplicacion/puertos';

describe('T06 — Dominio/Aplicación: Repositorios, Consultas, Modelos de Lectura y Puertos (CUL-DEP-001, 002, 008, D-01, D-05, D-08)', () => {
    it('debe definir e instanciar los tokens de repositorios de dominio', () => {
        expect(typeof TOKEN_REPOSITORIO_CULTIVOS).toBe('symbol');
        expect(typeof TOKEN_REPOSITORIO_VARIEDADES).toBe('symbol');
        expect(typeof TOKEN_REPOSITORIO_PERFILES_CULTIVO).toBe('symbol');
        expect(typeof TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO).toBe('symbol');
        expect(typeof TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD).toBe('symbol');
        expect(typeof TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS).toBe('symbol');
    });

    it('debe definir e instanciar los tokens de consultas de aplicación', () => {
        expect(typeof TOKEN_CONSULTA_CULTIVOS).toBe('symbol');
        expect(typeof TOKEN_CONSULTA_VARIEDADES).toBe('symbol');
        expect(typeof TOKEN_CONSULTA_PERFILES).toBe('symbol');
        expect(typeof TOKEN_CONSULTA_HABILITACIONES).toBe('symbol');
        expect(typeof TOKEN_CONSULTA_ESTADOS_FENOLOGICOS).toBe('symbol');
    });

    it('debe definir e instanciar los tokens de puertos consumidores para EMP, TER e INV/ADR-0015', () => {
        expect(typeof TOKEN_VERIFICADOR_EMPRESA).toBe('symbol');
        expect(typeof TOKEN_VERIFICADOR_LOTE).toBe('symbol');
        expect(typeof TOKEN_RESOLVEDOR_UNIDAD).toBe('symbol');
    });
});
