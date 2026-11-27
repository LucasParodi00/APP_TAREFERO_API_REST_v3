import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoFenologico } from '../../dominio/agregados/estado-fenologico';
import { EstadoFenologicoEntidad } from '../../dominio/enumeraciones';
import { CodigoEstadoFenologico, OrdenEstadoFenologico } from '../../dominio/objetos-valor';
import { RepositorioEstadosFenologicos, RepositorioHabilitacionesCultivo } from '../../dominio/repositorios';
import { VerificadorEmpresa } from '../../aplicacion/puertos';
import { ErrorCultivoNoHabilitado, ErrorOrdenFenologicoInvalido } from '../../dominio/errores';
import {
    CrearEstadoFenologicoCasoDeUso,
    ModificarEstadoFenologicoCasoDeUso,
    ReordenarEstadosFenologicosCasoDeUso,
    InactivarEstadoFenologicoCasoDeUso,
} from '../../aplicacion/comandos';

class DobleGeneradorId implements GeneradorIdentificadores {
    private contador = 1;
    generar(): string {
        const str = (this.contador++).toString().padStart(12, '0');
        return `018f0a00-0000-7000-8000-${str}`;
    }
}

class DobleRepoEstados implements RepositorioEstadosFenologicos {
    public estados = new Map<string, EstadoFenologico>();

    guardar(e: EstadoFenologico): Promise<void> {
        this.estados.set(e.id.valor, e);
        return Promise.resolve();
    }

    guardarMuchos(estados: EstadoFenologico[]): Promise<void> {
        for (const e of estados) {
            this.estados.set(e.id.valor, e);
        }
        return Promise.resolve();
    }

    buscarPorId(id: IdentificadorUuid): Promise<EstadoFenologico | null> {
        return Promise.resolve(this.estados.get(id.valor) ?? null);
    }

    buscarPorEmpresaYCultivo(empresaId: IdentificadorUuid, cultivoId: IdentificadorUuid): Promise<EstadoFenologico[]> {
        return Promise.resolve(
            Array.from(this.estados.values()).filter(
                (e) => e.empresaId.valor === empresaId.valor && e.cultivoId.valor === cultivoId.valor,
            ),
        );
    }

    buscarPorCodigo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
        codigo: CodigoEstadoFenologico,
    ): Promise<EstadoFenologico | null> {
        for (const e of this.estados.values()) {
            if (
                e.empresaId.valor === empresaId.valor &&
                e.cultivoId.valor === cultivoId.valor &&
                e.codigo.valor === codigo.valor
            ) {
                return Promise.resolve(e);
            }
        }
        return Promise.resolve(null);
    }

    buscarPorOrden(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
        orden: OrdenEstadoFenologico,
    ): Promise<EstadoFenologico | null> {
        for (const e of this.estados.values()) {
            if (e.empresaId.valor === empresaId.valor && e.cultivoId.valor === cultivoId.valor && e.orden.valor === orden.valor) {
                return Promise.resolve(e);
            }
        }
        return Promise.resolve(null);
    }

    listarPorCultivo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
        soloActivos = false,
    ): Promise<EstadoFenologico[]> {
        return Promise.resolve(
            Array.from(this.estados.values()).filter(
                (e) =>
                    e.empresaId.valor === empresaId.valor &&
                    e.cultivoId.valor === cultivoId.valor &&
                    (!soloActivos || e.estado === EstadoFenologicoEntidad.ACTIVO),
            ),
        );
    }

    tieneReferenciasHistoricas(_id: IdentificadorUuid): Promise<boolean> {
        void _id;
        return Promise.resolve(false);
    }
}

describe('Aceptación @CUL-UC-013 — Catálogo de Estados Fenológicos', () => {
    let repoEstados: DobleRepoEstados;
    let repoHabCultivo: RepositorioHabilitacionesCultivo;
    let verificadorEmpresa: VerificadorEmpresa;
    let generadorId: DobleGeneradorId;

    let casoCrearEstado: CrearEstadoFenologicoCasoDeUso;
    let casoModificarEstado: ModificarEstadoFenologicoCasoDeUso;
    let casoReordenarEstados: ReordenarEstadosFenologicosCasoDeUso;
    let casoInactivarEstado: InactivarEstadoFenologicoCasoDeUso;

    const empresaId = '018f0a00-0000-7000-8000-000000000010';
    const cultivoId = '018f0a00-0000-7000-8000-000000000020';

    const contextoAdminEmpresa: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: '018f0a00-0000-7000-8000-000000000001',
        empresaId,
        roles: ['ADMINISTRADOR_EMPRESA'],
        permisos: ['CUL-UC-013'],
    };

    beforeEach(() => {
        repoEstados = new DobleRepoEstados();
        generadorId = new DobleGeneradorId();

        repoHabCultivo = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorEmpresaYCultivo: jest.fn().mockResolvedValue({
                id: new IdentificadorUuid('018f0a00-0000-7000-8000-000000000030'),
                estaHabilitada: () => true,
            }),
            buscarPorId: jest.fn().mockResolvedValue(null),
        };
        verificadorEmpresa = {
            verificarEmpresaActiva: jest.fn().mockResolvedValue(true),
        };

        casoCrearEstado = new CrearEstadoFenologicoCasoDeUso(repoHabCultivo, repoEstados, verificadorEmpresa, generadorId);
        casoModificarEstado = new ModificarEstadoFenologicoCasoDeUso(repoEstados);
        casoReordenarEstados = new ReordenarEstadosFenologicosCasoDeUso(repoEstados);
        casoInactivarEstado = new InactivarEstadoFenologicoCasoDeUso(repoEstados);
    });

    it('flujo completo: crear estados -> reordenar correlativamente -> modificar -> inactivar', async () => {
        // 1. Crear estados 1, 2 y 3
        const e1 = await casoCrearEstado.ejecutar({
            contexto: contextoAdminEmpresa,
            empresaId,
            cultivoId,
            codigo: 'BROTACION',
            nombre: 'Brotación inicial',
            orden: 1,
        });

        const e2 = await casoCrearEstado.ejecutar({
            contexto: contextoAdminEmpresa,
            empresaId,
            cultivoId,
            codigo: 'CRECIMIENTO',
            nombre: 'Crecimiento vegetativo',
            orden: 2,
        });

        const e3 = await casoCrearEstado.ejecutar({
            contexto: contextoAdminEmpresa,
            empresaId,
            cultivoId,
            codigo: 'MADURACION',
            nombre: 'Maduración de hoja',
            orden: 3,
        });

        expect(e1.orden).toBe(1);
        expect(e2.orden).toBe(2);
        expect(e3.orden).toBe(3);

        // 2. Reordenar con secuencia correlativa válida [e2 -> 1, e1 -> 2, e3 -> 3]
        const reordenados = await casoReordenarEstados.ejecutar({
            contexto: contextoAdminEmpresa,
            empresaId,
            cultivoId,
            items: [
                { id: e2.id, nuevoOrden: 1 },
                { id: e1.id, nuevoOrden: 2 },
                { id: e3.id, nuevoOrden: 3 },
            ],
        });

        expect(reordenados).toHaveLength(3);
        const nuevoE2 = reordenados.find((x) => x.id === e2.id);
        const nuevoE1 = reordenados.find((x) => x.id === e1.id);
        expect(nuevoE2?.orden).toBe(1);
        expect(nuevoE1?.orden).toBe(2);

        // 3. Modificar metadatos
        const modificado = await casoModificarEstado.ejecutar({
            contexto: contextoAdminEmpresa,
            id: e1.id,
            nombre: 'Brotación y elongación',
            descripcion: 'Aparición de los primeros brotes',
        });
        expect(modificado.nombre).toBe('Brotación y elongación');

        // 4. Inactivar estado
        const inactivo = await casoInactivarEstado.ejecutar({
            contexto: contextoAdminEmpresa,
            id: e3.id,
        });
        expect(inactivo.estado).toBe(EstadoFenologicoEntidad.INACTIVO);
    });

    it('debe rechazar reordenamiento con órdenes duplicados', async () => {
        const e1 = await casoCrearEstado.ejecutar({
            contexto: contextoAdminEmpresa,
            empresaId,
            cultivoId,
            codigo: 'E1',
            nombre: 'Estado 1',
            orden: 1,
        });

        const e2 = await casoCrearEstado.ejecutar({
            contexto: contextoAdminEmpresa,
            empresaId,
            cultivoId,
            codigo: 'E2',
            nombre: 'Estado 2',
            orden: 2,
        });

        // Ordenes duplicados (ambos orden 1)
        await expect(
            casoReordenarEstados.ejecutar({
                contexto: contextoAdminEmpresa,
                empresaId,
                cultivoId,
                items: [
                    { id: e1.id, nuevoOrden: 1 },
                    { id: e2.id, nuevoOrden: 1 },
                ],
            }),
        ).rejects.toThrow(ErrorOrdenFenologicoInvalido);
    });

    it('debe rechazar creación si el cultivo no está habilitado en la empresa', async () => {
        (repoHabCultivo.buscarPorEmpresaYCultivo as jest.Mock).mockResolvedValue(null);

        await expect(
            casoCrearEstado.ejecutar({
                contexto: contextoAdminEmpresa,
                empresaId,
                cultivoId,
                codigo: 'ESTADO_X',
                nombre: 'Estado X',
                orden: 1,
            }),
        ).rejects.toThrow(ErrorCultivoNoHabilitado);
    });
});
