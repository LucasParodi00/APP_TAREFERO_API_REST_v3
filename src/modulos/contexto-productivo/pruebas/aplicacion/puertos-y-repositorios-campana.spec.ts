import { REPOSITORIO_IMPLANTACIONES, REPOSITORIO_CAMPANAS, REPOSITORIO_CICLOS_PRODUCTIVOS } from '../../dominio/repositorios';
import {
    CONSULTA_IMPLANTACIONES,
    CONSULTA_CAMPANAS,
    CONSULTA_CICLOS_PRODUCTIVOS,
    TOKEN_SERVICIO_LOTES_TERRITORIO,
} from '../../aplicacion/puertos';

describe('T04 — Contratos de repositorios y puertos de aplicación para Implantaciones, Campañas y Ciclos', () => {
    it('debe definir tokens de inyección de repositorios de dominio', () => {
        expect(typeof REPOSITORIO_IMPLANTACIONES).toBe('symbol');
        expect(REPOSITORIO_IMPLANTACIONES.description).toBe('REPOSITORIO_IMPLANTACIONES');

        expect(typeof REPOSITORIO_CAMPANAS).toBe('symbol');
        expect(REPOSITORIO_CAMPANAS.description).toBe('REPOSITORIO_CAMPANAS');

        expect(typeof REPOSITORIO_CICLOS_PRODUCTIVOS).toBe('symbol');
        expect(REPOSITORIO_CICLOS_PRODUCTIVOS.description).toBe('REPOSITORIO_CICLOS_PRODUCTIVOS');
    });

    it('debe definir tokens de inyección de puertos de consulta y consumidores de aplicación', () => {
        expect(typeof CONSULTA_IMPLANTACIONES).toBe('symbol');
        expect(CONSULTA_IMPLANTACIONES.description).toBe('CONSULTA_IMPLANTACIONES');

        expect(typeof CONSULTA_CAMPANAS).toBe('symbol');
        expect(CONSULTA_CAMPANAS.description).toBe('CONSULTA_CAMPANAS');

        expect(typeof CONSULTA_CICLOS_PRODUCTIVOS).toBe('symbol');
        expect(CONSULTA_CICLOS_PRODUCTIVOS.description).toBe('CONSULTA_CICLOS_PRODUCTIVOS');

        expect(typeof TOKEN_SERVICIO_LOTES_TERRITORIO).toBe('symbol');
        expect(TOKEN_SERVICIO_LOTES_TERRITORIO.description).toBe('TOKEN_SERVICIO_LOTES_TERRITORIO');
    });
});
