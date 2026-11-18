/* eslint-disable @typescript-eslint/unbound-method */
import { QueryRunner } from 'typeorm';
import { CrearTablaRegistrosIdempotencia1731450001000 } from '../../../../migraciones/comun/1731450001000-CrearTablaRegistrosIdempotencia';

describe('Migración Técnica Común — Tabla Registros Idempotencia (T04)', () => {
    let mockQueryRunner: jest.Mocked<QueryRunner>;
    let migracion: CrearTablaRegistrosIdempotencia1731450001000;

    beforeEach(() => {
        mockQueryRunner = {
            createTable: jest.fn().mockResolvedValue(undefined),
            dropTable: jest.fn().mockResolvedValue(undefined),
            query: jest.fn().mockResolvedValue(undefined),
        } as unknown as jest.Mocked<QueryRunner>;

        migracion = new CrearTablaRegistrosIdempotencia1731450001000();
    });

    it('debe crear la tabla registros_idempotencia con las columnas requeridas en el método up', async () => {
        await migracion.up(mockQueryRunner);

        expect(mockQueryRunner.createTable).toHaveBeenCalledTimes(1);
        const primerArgumento = mockQueryRunner.createTable.mock.calls[0][0];
        expect(primerArgumento.name).toBe('registros_idempotencia');

        const nombresColumnas = primerArgumento.columns.map((c) => c.name);
        expect(nombresColumnas).toContain('id');
        expect(nombresColumnas).toContain('empresa_id');
        expect(nombresColumnas).toContain('actor_id');
        expect(nombresColumnas).toContain('operacion');
        expect(nombresColumnas).toContain('clave');
        expect(nombresColumnas).toContain('huella');
        expect(nombresColumnas).toContain('estado');
        expect(nombresColumnas).toContain('codigo_estado');
        expect(nombresColumnas).toContain('cuerpo_respuesta');
        expect(nombresColumnas).toContain('cabeceras_respuesta');
        expect(nombresColumnas).toContain('creado_en');
        expect(nombresColumnas).toContain('expira_en');
    });

    it('debe crear índices para unicidad y expiración', async () => {
        await migracion.up(mockQueryRunner);

        // Se deben crear índices para unicidad y para la limpieza de retención
        expect(mockQueryRunner.query).toHaveBeenCalledWith(expect.stringContaining('CREATE UNIQUE INDEX'));
        expect(mockQueryRunner.query).toHaveBeenCalledWith(expect.stringContaining('CREATE INDEX'));
    });

    it('debe eliminar la tabla en el método down', async () => {
        await migracion.down(mockQueryRunner);

        expect(mockQueryRunner.dropTable).toHaveBeenCalledWith('registros_idempotencia', true);
    });
});
