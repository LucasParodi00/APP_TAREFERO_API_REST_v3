import { ProveedorCampaniasAdaptador } from '../../infraestructura/adaptadores/proveedor-campanias.adaptador';
import { ProveedorTerritorioAdaptador } from '../../infraestructura/adaptadores/proveedor-territorio.adaptador';
import { ProveedorPersonalAdaptador } from '../../infraestructura/adaptadores/proveedor-personal.adaptador';

describe('T07 - Adaptadores de infraestructura para CUL, TER y PER', () => {
    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';

    describe('ProveedorCampaniasAdaptador', () => {
        it('debe mapear correctamente las campañas retornadas por CUL', async () => {
            const consultaMock = {
                listar: jest.fn().mockResolvedValue([
                    {
                        id: 'camp-1',
                        nombre: 'Campaña Maíz',
                        fechaInicio: '2026-01-01',
                        fechaFinTentativa: '2026-12-31',
                        alcances: [{ loteId: 'lote-1', implantacionId: null }],
                    },
                ]),
                obtenerPorId: jest.fn(),
            };

            const adaptador = new ProveedorCampaniasAdaptador(consultaMock);
            const res = await adaptador.obtenerCampaniasActivas(empresaId, new Date());
            expect(res).toHaveLength(1);
            expect(res[0].id).toBe('camp-1');
            expect(res[0].lotesIds).toContain('lote-1');
        });
    });

    describe('ProveedorTerritorioAdaptador', () => {
        it('debe validar si el lote está activo con TER', async () => {
            const resolvedorMock = {
                resolverPorId: jest.fn().mockResolvedValue({
                    id: 'lote-1',
                    empresaId,
                    chacraId: 'chacra-1',
                    codigo: 'L1',
                    estado: 'ACTIVO',
                }),
            };

            const adaptador = new ProveedorTerritorioAdaptador(resolvedorMock);
            const activo = await adaptador.validarLoteActivo(empresaId, 'lote-1');
            expect(activo).toBe(true);
        });
    });

    describe('ProveedorPersonalAdaptador', () => {
        it('debe validar empleado activo con PER', async () => {
            const verificadorMock = {
                verificarEmpleadoActivo: jest.fn().mockResolvedValue(true),
                obtenerEmpleadoPublico: jest.fn(),
            };

            const adaptador = new ProveedorPersonalAdaptador(verificadorMock);
            const activo = await adaptador.validarEmpleadoActivo(empresaId, 'emp-1');
            expect(activo).toBe(true);
        });
    });
});
