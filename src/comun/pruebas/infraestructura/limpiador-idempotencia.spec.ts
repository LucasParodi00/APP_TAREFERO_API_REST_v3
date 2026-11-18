/* eslint-disable @typescript-eslint/unbound-method */
import { DataSource, EntityManager } from 'typeorm';
import { EjecutorIdempotenteTypeOrm, UnidadTransaccionalTypeOrm } from '../../infraestructura';

describe('Infraestructura Común — LimpiadorIdempotencia (T06)', () => {
    let mockEntityManager: jest.Mocked<EntityManager>;
    let mockDataSource: jest.Mocked<DataSource>;
    let unidadTransaccional: UnidadTransaccionalTypeOrm;
    let limpiador: EjecutorIdempotenteTypeOrm;

    beforeEach(() => {
        mockEntityManager = {
            query: jest.fn(),
        } as unknown as jest.Mocked<EntityManager>;

        mockDataSource = {
            manager: mockEntityManager,
            transaction: jest.fn(),
        } as unknown as jest.Mocked<DataSource>;

        unidadTransaccional = new UnidadTransaccionalTypeOrm(mockDataSource);
        limpiador = new EjecutorIdempotenteTypeOrm(mockDataSource, unidadTransaccional);
    });

    it('debe ejecutar la limpieza de registros expirados con límite por lote y retornar el total eliminado', async () => {
        mockEntityManager.query.mockResolvedValueOnce([{ total: 42 }]);

        const eliminados = await limpiador.limpiarExpirados(500);

        expect(eliminados).toBe(42);
        expect(mockEntityManager.query).toHaveBeenCalledTimes(1);

        const [sql, params] = mockEntityManager.query.mock.calls[0];

        expect(sql).toContain("estado = 'CONFIRMADO'");
        expect(sql).toContain('expira_en < $1');
        expect(sql).toContain('LIMIT $2');
        expect((params as unknown[])[1]).toBe(500);
        expect((params as unknown[])[0]).toBeInstanceOf(Date);
    });

    it('debe utilizar 1000 como límite por defecto si no se especifica', async () => {
        mockEntityManager.query.mockResolvedValueOnce([{ total: 0 }]);

        const eliminados = await limpiador.limpiarExpirados();

        expect(eliminados).toBe(0);
        const llamada = mockEntityManager.query.mock.calls[0];
        const params = llamada[1] as unknown[];
        expect(params[1]).toBe(1000);
    });
});
