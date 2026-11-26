import { ProveedorUnidadesLocalAdaptador } from '../../infraestructura/adaptadores/proveedor-unidades-local.adaptador';

describe('T05 - ProveedorUnidadesLocalAdaptador (ADR-0015, LAB-DEP-005)', () => {
    it('debe cargar el archivo oficial recursos/catalogos/unidades.v1.json por defecto', async () => {
        const adaptador = new ProveedorUnidadesLocalAdaptador();
        const hectareaId = '01a20d79-0207-729e-9f80-f4164702bb85';

        const unidad = await adaptador.obtenerPorId(hectareaId);
        expect(unidad).not.toBeNull();
        expect(unidad?.codigo).toBe('HECTAREA');
        expect(unidad?.simbolo).toBe('ha');
        expect(unidad?.magnitud).toBe('SUPERFICIE');
        expect(unidad?.activa).toBe(true);
    });

    it('debe retornar null cuando la unidad no existe', async () => {
        const adaptador = new ProveedorUnidadesLocalAdaptador();
        const resultado = await adaptador.obtenerPorId('00000000-0000-0000-0000-000000000000');
        expect(resultado).toBeNull();
    });

    it('debe cargar correctamente desde contenido JSON directo en memoria', async () => {
        const jsonMock = JSON.stringify([
            {
                id: '018f0000-0000-7000-8000-000000000001',
                codigo: 'LITRO',
                simbolo: 'L',
                magnitud: 'VOLUMEN',
                estado: 'ACTIVA',
            },
        ]);
        const adaptador = ProveedorUnidadesLocalAdaptador.desdeJson(jsonMock);
        const unidad = await adaptador.obtenerPorId('018f0000-0000-7000-8000-000000000001');

        expect(unidad?.codigo).toBe('LITRO');
        expect(unidad?.activa).toBe(true);
    });

    it('debe fallar si el catálogo contiene entradas inválidas o IDs duplicados', () => {
        const jsonDuplicado = JSON.stringify([
            { id: 'u1', codigo: 'KG', simbolo: 'kg', magnitud: 'MASA', estado: 'ACTIVA' },
            { id: 'u1', codigo: 'G', simbolo: 'g', magnitud: 'MASA', estado: 'ACTIVA' },
        ]);
        expect(() => ProveedorUnidadesLocalAdaptador.desdeJson(jsonDuplicado)).toThrow();
    });
});
