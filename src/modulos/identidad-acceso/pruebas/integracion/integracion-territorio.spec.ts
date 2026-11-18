import { ResolvedorChacraDesdeModuloTerritorio } from '../../infraestructura/adaptadores/resolvedor-chacra-desde-modulo-territorio';
import { ResolvedorChacraPublico } from '../../../territorio/aplicacion/puertos/resolvedor-chacra-publico.puerto';
import { ValidacionTerritorialNoDisponible } from '../../dominio/errores/errores-identidad-acceso';

describe('T10 — Adaptador de Integración con Territorio (ACC-DEP-005, ACC-BR-024, D-03)', () => {
    let resolvedorPublicoMock: jest.Mocked<ResolvedorChacraPublico>;
    let adaptador: ResolvedorChacraDesdeModuloTerritorio;

    const CHACRA_ID = '01933b45-1234-7000-8000-000000000001';
    const EMPRESA_ID = '01933b45-1234-7000-8000-000000000002';

    beforeEach(() => {
        resolvedorPublicoMock = {
            resolverPorId: jest.fn(),
        };
        adaptador = new ResolvedorChacraDesdeModuloTerritorio(resolvedorPublicoMock);
    });

    it('debe mapear fielmente una Chacra existente y activa devuelta por TER', async () => {
        resolvedorPublicoMock.resolverPorId.mockResolvedValueOnce({
            id: CHACRA_ID,
            empresaId: EMPRESA_ID,
            estado: 'ACTIVA' as any,
        });

        const resultado = await adaptador.resolverPorId(CHACRA_ID);

        expect(resultado).not.toBeNull();
        expect(resultado?.id).toBe(CHACRA_ID);
        expect(resultado?.empresaId).toBe(EMPRESA_ID);
        expect(resultado?.estado).toBe('ACTIVA');
        expect(resolvedorPublicoMock.resolverPorId).toHaveBeenCalledWith(CHACRA_ID);
    });

    it('debe devolver null cuando la Chacra no existe en TER', async () => {
        resolvedorPublicoMock.resolverPorId.mockResolvedValueOnce(null);

        const resultado = await adaptador.resolverPorId('chacra-inexistente');

        expect(resultado).toBeNull();
    });

    it('debe propagar los datos cuando la Chacra es INACTIVA en TER para validación del CU', async () => {
        resolvedorPublicoMock.resolverPorId.mockResolvedValueOnce({
            id: CHACRA_ID,
            empresaId: EMPRESA_ID,
            estado: 'INACTIVA' as any,
        });

        const resultado = await adaptador.resolverPorId(CHACRA_ID);

        expect(resultado?.estado).toBe('INACTIVA');
    });

    it('debe traducir cualquier error o falla de TER a ValidacionTerritorialNoDisponible', async () => {
        resolvedorPublicoMock.resolverPorId.mockRejectedValueOnce(
            new Error('Timeout de base de datos en Territorio'),
        );

        await expect(adaptador.resolverPorId(CHACRA_ID)).rejects.toThrow(
            ValidacionTerritorialNoDisponible,
        );
    });
});
