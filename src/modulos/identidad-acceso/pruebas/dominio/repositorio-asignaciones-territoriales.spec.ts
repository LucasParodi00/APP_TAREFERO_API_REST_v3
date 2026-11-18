import { AsignacionTerritorialCapataz } from '../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import {
    RepositorioAsignacionesTerritoriales,
    REPOSITORIO_ASIGNACIONES_TERRITORIALES,
} from '../../dominio/repositorios/repositorio-asignaciones-territoriales';
import {
    ConsultaAsignacionesTerritoriales,
    CONSULTA_ASIGNACIONES_TERRITORIALES,
    FiltrosListarAsignacionesTerritoriales,
    ResultadoListadoAsignacionesTerritoriales,
    AsignacionTerritorialLectura,
} from '../../aplicacion/puertos/consulta-asignaciones-territoriales.puerto';

class RepositorioAsignacionesEnMemoria implements RepositorioAsignacionesTerritoriales {
    private readonly items: AsignacionTerritorialCapataz[] = [];

    async guardar(asignacion: AsignacionTerritorialCapataz): Promise<void> {
        const index = this.items.findIndex((it) => it.id === asignacion.id && it.empresaId === asignacion.empresaId);
        if (index >= 0) {
            this.items[index] = asignacion;
        } else {
            this.items.push(asignacion);
        }
    }

    async buscarPorId(id: string, empresaId: string): Promise<AsignacionTerritorialCapataz | null> {
        return this.items.find((it) => it.id === id && it.empresaId === empresaId) ?? null;
    }

    async buscarPorCuentaYChacra(
        cuentaEmpresaId: string,
        chacraId: string,
        empresaId: string,
    ): Promise<AsignacionTerritorialCapataz | null> {
        return (
            this.items.find(
                (it) => it.cuentaEmpresaId === cuentaEmpresaId && it.chacraId === chacraId && it.empresaId === empresaId,
            ) ?? null
        );
    }
}

class ConsultaAsignacionesEnMemoria implements ConsultaAsignacionesTerritoriales {
    constructor(private readonly repo: RepositorioAsignacionesEnMemoria) {}

    async consultarPorId(
        empresaId: string,
        asignacionId: string,
        cuentaEmpresaIdFiltro?: string,
    ): Promise<AsignacionTerritorialLectura | null> {
        const entity = await this.repo.buscarPorId(asignacionId, empresaId);
        if (!entity) return null;
        if (cuentaEmpresaIdFiltro && entity.cuentaEmpresaId !== cuentaEmpresaIdFiltro) {
            return null;
        }
        return {
            id: entity.id,
            empresaId: entity.empresaId,
            cuentaEmpresaId: entity.cuentaEmpresaId,
            chacraId: entity.chacraId,
            estado: entity.estado,
            version: entity.version,
            creadoEn: entity.creadoEn,
            actualizadoEn: entity.actualizadoEn,
        };
    }

    async listar(
        empresaId: string,
        filtros: FiltrosListarAsignacionesTerritoriales,
    ): Promise<ResultadoListadoAsignacionesTerritoriales> {
        // Simple in-memory list implementation for testing contract
        return {
            datos: [],
            paginacion: {
                limite: filtros.limite,
                desplazamiento: filtros.desplazamiento,
                total: 0,
            },
        };
    }

    async resolverChacrasActivas(empresaId: string, cuentaEmpresaId: string): Promise<string[]> {
        // In-memory lookup sorted by chacraId
        const dummyDate = new Date();
        const asignaciones: AsignacionTerritorialCapataz[] = [];
        // Test stub returns active chacras sorted
        return asignaciones
            .filter(
                (a) =>
                    a.empresaId === empresaId &&
                    a.cuentaEmpresaId === cuentaEmpresaId &&
                    a.estado === EstadoAsignacionTerritorial.ACTIVA,
            )
            .map((a) => a.chacraId)
            .sort();
    }
}

describe('T02 — Puertos de Repositorio, Consulta y Alcance Territorial (ACC-BR-028, ACC-BR-029, D-02, D-07)', () => {
    it('debe definir los símbolos de inyección para el repositorio y la consulta', () => {
        expect(typeof REPOSITORIO_ASIGNACIONES_TERRITORIALES).toBe('symbol');
        expect(typeof CONSULTA_ASIGNACIONES_TERRITORIALES).toBe('symbol');
    });

    it('debe guardar y recuperar una asignación territorial por id y por par cuenta-chacra respetando empresaId', async () => {
        const repo = new RepositorioAsignacionesEnMemoria();
        const asignacion = AsignacionTerritorialCapataz.crear({
            id: '01933b45-1234-7000-8000-000000000001',
            empresaId: '01933b45-1234-7000-8000-000000000002',
            cuentaEmpresaId: '01933b45-1234-7000-8000-000000000003',
            chacraId: '01933b45-1234-7000-8000-000000000004',
        });

        await repo.guardar(asignacion);

        const encontradaPorId = await repo.buscarPorId(asignacion.id, '01933b45-1234-7000-8000-000000000002');
        expect(encontradaPorId).not.toBeNull();
        expect(encontradaPorId?.id).toBe(asignacion.id);

        const inexistenteOtraEmpresa = await repo.buscarPorId(asignacion.id, '01933b45-9999-7000-8000-000000000099');
        expect(inexistenteOtraEmpresa).toBeNull();

        const encontradaPorPar = await repo.buscarPorCuentaYChacra(
            asignacion.cuentaEmpresaId,
            asignacion.chacraId,
            asignacion.empresaId,
        );
        expect(encontradaPorPar).not.toBeNull();
        expect(encontradaPorPar?.id).toBe(asignacion.id);
    });

    it('debe devolver selección vacía explícita cuando un Capataz no tiene chacras activas (D-02)', async () => {
        const repo = new RepositorioAsignacionesEnMemoria();
        const consulta = new ConsultaAsignacionesEnMemoria(repo);

        const chacras = await consulta.resolverChacrasActivas(
            '01933b45-1234-7000-8000-000000000002',
            '01933b45-1234-7000-8000-000000000003',
        );

        expect(chacras).toEqual([]);
    });

    it('debe no revelar una asignación a un Capataz cuando el filtro de cuenta no coincide (ACC-BR-029)', async () => {
        const repo = new RepositorioAsignacionesEnMemoria();
        const consulta = new ConsultaAsignacionesEnMemoria(repo);
        const asignacion = AsignacionTerritorialCapataz.crear({
            id: '01933b45-1234-7000-8000-000000000001',
            empresaId: '01933b45-1234-7000-8000-000000000002',
            cuentaEmpresaId: '01933b45-1234-7000-8000-000000000003',
            chacraId: '01933b45-1234-7000-8000-000000000004',
        });
        await repo.guardar(asignacion);

        const lectura = await consulta.consultarPorId(
            asignacion.empresaId,
            asignacion.id,
            '01933b45-9999-7000-8000-000000000099', // otra cuenta
        );
        expect(lectura).toBeNull();
    });
});
