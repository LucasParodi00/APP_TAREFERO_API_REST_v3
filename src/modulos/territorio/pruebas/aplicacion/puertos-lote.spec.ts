import { TOKEN_REPOSITORIO_LOTES, type RepositorioLotes } from '../../dominio/repositorios/repositorio-lotes';
import { TOKEN_CONSULTA_LOTES, type ConsultaLotes } from '../../aplicacion/consultas/consulta-lotes.puerto';
import { TOKEN_SERVICIO_ESPACIAL, type ServicioEspacial } from '../../aplicacion/puertos/servicio-espacial.puerto';
import {
    TOKEN_VERIFICADOR_PROCESOS_CULTIVO,
    TOKEN_VERIFICADOR_PROCESOS_LABORES,
    type VerificadorProcesosCultivo,
    type VerificadorProcesosLabores,
} from '../../aplicacion/puertos/verificador-procesos-lote.puerto';
import {
    TOKEN_RESOLVEDOR_LOTE_PUBLICO,
    type ResolvedorLotePublico,
    type LotePublico,
} from '../../aplicacion/puertos/resolvedor-lote-publico.puerto';
import type { Lote } from '../../dominio/agregados/lote';
import type { PoligonoGeoJson } from '../../dominio/objetos-valor';

describe('T03 - Contratos de Repositorios, Consultas y Puertos de Lote', () => {
    it('debe definir los tokens de inyección como símbolos únicos', () => {
        expect(typeof TOKEN_REPOSITORIO_LOTES).toBe('symbol');
        expect(typeof TOKEN_CONSULTA_LOTES).toBe('symbol');
        expect(typeof TOKEN_SERVICIO_ESPACIAL).toBe('symbol');
        expect(typeof TOKEN_VERIFICADOR_PROCESOS_CULTIVO).toBe('symbol');
        expect(typeof TOKEN_VERIFICADOR_PROCESOS_LABORES).toBe('symbol');
        expect(typeof TOKEN_RESOLVEDOR_LOTE_PUBLICO).toBe('symbol');
    });

    it('debe permitir instanciar dobles compatibles con RepositorioLotes', async () => {
        const repo: RepositorioLotes = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
            existePorCodigoEnChacra: jest.fn().mockResolvedValue(false),
        };

        await expect(repo.guardar({} as unknown as Lote)).resolves.toBeUndefined();
        await expect(repo.buscarPorId('lot-1', 'emp-1')).resolves.toBeNull();
        await expect(repo.existePorCodigoEnChacra('cha-1', 'l-01')).resolves.toBe(false);
    });

    it('debe permitir instanciar dobles compatibles con ConsultaLotes', async () => {
        const consulta: ConsultaLotes = {
            obtenerPorId: jest.fn().mockResolvedValue(null),
            listar: jest.fn().mockResolvedValue({ datos: [], paginacion: { total: 0, limite: 10, desplazamiento: 0 } }),
            obtenerVersionesGeometricas: jest.fn().mockResolvedValue([]),
            contarLotesActivosPorChacra: jest.fn().mockResolvedValue(0),
            resolverPublicoPorId: jest.fn().mockResolvedValue(null),
        };

        const res = await consulta.listar({ empresaId: 'emp-1' }, { limite: 10, desplazamiento: 0 });
        expect(res.datos).toEqual([]);
        expect(res.paginacion.total).toBe(0);
    });

    it('debe permitir instanciar dobles de ServicioEspacial', async () => {
        const servicio: ServicioEspacial = {
            validarNoSuperposicionYCalcularSuperficie: jest.fn().mockResolvedValue({ superficieHectareas: 10.5 }),
        };

        const res = await servicio.validarNoSuperposicionYCalcularSuperficie('emp-1', {} as unknown as PoligonoGeoJson);
        expect(res.superficieHectareas).toBe(10.5);
    });

    it('debe permitir dobles de verificadores de procesos de CUL y LAB', async () => {
        const c: VerificadorProcesosCultivo = {
            tieneImplantacionesActivas: jest.fn().mockResolvedValue(false),
        };
        const l: VerificadorProcesosLabores = {
            tieneOperacionesPendientes: jest.fn().mockResolvedValue(false),
        };

        await expect(c.tieneImplantacionesActivas('lot-1', 'emp-1')).resolves.toBe(false);
        await expect(l.tieneOperacionesPendientes('lot-1', 'emp-1')).resolves.toBe(false);
    });

    it('debe proveer la estructura esperada por ResolvedorLotePublico para CUL y LAB', async () => {
        const lotePub: LotePublico = {
            id: 'lot-001',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: 'L-01',
            estado: 'ACTIVO',
            superficieOficialHectareas: 14.52,
        };

        const resolvedor: ResolvedorLotePublico = {
            resolverPorId: jest.fn().mockResolvedValue(lotePub),
        };

        const resultado = await resolvedor.resolverPorId('lot-001');
        expect(resultado).toEqual(lotePub);
    });
});
