import { randomUUID } from 'crypto';
import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCultivo, EstadoFenologicoEntidad, EstadoHabilitacion } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorCultivoNoHabilitado,
    ErrorEstadoFenologicoInvalido,
    ErrorOrdenFenologicoInvalido,
} from '../../dominio/errores';
import { Cultivo, EstadoFenologico, HabilitacionCultivoEmpresa } from '../../dominio/agregados';
import { CodigoCultivo, NombreCultivo } from '../../dominio/objetos-valor';
import { RepositorioCultivos, RepositorioHabilitacionesCultivo, RepositorioEstadosFenologicos } from '../../dominio/repositorios';
import { VerificadorEmpresa } from '../../aplicacion/puertos/verificador-empresa.puerto';
import {
    ConsultaEstadosFenologicos,
    FiltrosConsultaEstadosFenologicos,
} from '../../aplicacion/consultas/consulta-estados-fenologicos.puerto';
import { EstadoFenologicoLectura } from '../../aplicacion/modelos-lectura';
import {
    CrearEstadoFenologicoCasoDeUso,
    ModificarEstadoFenologicoCasoDeUso,
    ReordenarEstadosFenologicosCasoDeUso,
    InactivarEstadoFenologicoCasoDeUso,
} from '../../aplicacion/comandos';
import { ListarEstadosFenologicosCasoDeUso } from '../../aplicacion/consultas/listar-estados-fenologicos.caso-de-uso';

class RepositorioCultivosEnMemoria implements RepositorioCultivos {
    private readonly items: Map<string, Cultivo> = new Map();

    guardar(cultivo: Cultivo): Promise<void> {
        this.items.set(cultivo.id.valor, cultivo);
        return Promise.resolve();
    }
    buscarPorId(id: IdentificadorUuid): Promise<Cultivo | null> {
        return Promise.resolve(this.items.get(id.valor) ?? null);
    }
    buscarPorCodigo(codigo: { valor: string }): Promise<Cultivo | null> {
        for (const item of this.items.values()) {
            if (item.codigo.valor === codigo.valor) return Promise.resolve(item);
        }
        return Promise.resolve(null);
    }
    buscarPorNombreNormalizado(nombreNormalizado: string): Promise<Cultivo | null> {
        for (const item of this.items.values()) {
            if (item.nombre.normalizar() === nombreNormalizado) return Promise.resolve(item);
        }
        return Promise.resolve(null);
    }
    tieneReferenciasHistoricas(_id: IdentificadorUuid): Promise<boolean> {
        void _id;
        return Promise.resolve(false);
    }
}

class RepositorioHabilitacionesCultivoEnMemoria implements RepositorioHabilitacionesCultivo {
    private readonly items: Map<string, HabilitacionCultivoEmpresa> = new Map();

    guardar(hab: HabilitacionCultivoEmpresa): Promise<void> {
        this.items.set(`${hab.empresaId.valor}_${hab.cultivoId.valor}`, hab);
        return Promise.resolve();
    }
    buscarPorEmpresaYCultivo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
    ): Promise<HabilitacionCultivoEmpresa | null> {
        return Promise.resolve(this.items.get(`${empresaId.valor}_${cultivoId.valor}`) ?? null);
    }
    buscarPorEmpresa(empresaId: IdentificadorUuid): Promise<HabilitacionCultivoEmpresa[]> {
        const res: HabilitacionCultivoEmpresa[] = [];
        for (const item of this.items.values()) {
            if (item.empresaId.equals(empresaId)) res.push(item);
        }
        return Promise.resolve(res);
    }
}

class RepositorioEstadosFenologicosEnMemoria implements RepositorioEstadosFenologicos {
    private readonly items: Map<string, EstadoFenologico> = new Map();

    guardar(estado: EstadoFenologico): Promise<void> {
        this.items.set(estado.id.valor, estado);
        return Promise.resolve();
    }
    guardarMuchos(estados: EstadoFenologico[]): Promise<void> {
        for (const e of estados) {
            this.items.set(e.id.valor, e);
        }
        return Promise.resolve();
    }
    buscarPorId(id: IdentificadorUuid): Promise<EstadoFenologico | null> {
        return Promise.resolve(this.items.get(id.valor) ?? null);
    }
    buscarPorEmpresaYCultivo(empresaId: IdentificadorUuid, cultivoId: IdentificadorUuid): Promise<EstadoFenologico[]> {
        const res: EstadoFenologico[] = [];
        for (const item of this.items.values()) {
            if (item.empresaId.equals(empresaId) && item.cultivoId.equals(cultivoId)) {
                res.push(item);
            }
        }
        res.sort((a, b) => a.orden.valor - b.orden.valor);
        return Promise.resolve(res);
    }
    buscarPorCodigo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
        codigo: { valor: string },
    ): Promise<EstadoFenologico | null> {
        for (const item of this.items.values()) {
            if (item.empresaId.equals(empresaId) && item.cultivoId.equals(cultivoId) && item.codigo.valor === codigo.valor) {
                return Promise.resolve(item);
            }
        }
        return Promise.resolve(null);
    }
    buscarPorOrden(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
        orden: { valor: number },
    ): Promise<EstadoFenologico | null> {
        for (const item of this.items.values()) {
            if (item.empresaId.equals(empresaId) && item.cultivoId.equals(cultivoId) && item.orden.valor === orden.valor) {
                return Promise.resolve(item);
            }
        }
        return Promise.resolve(null);
    }
    tieneReferenciasHistoricas(_id: IdentificadorUuid): Promise<boolean> {
        void _id;
        return Promise.resolve(false);
    }
}

class ConsultaEstadosFenologicosEnMemoria implements ConsultaEstadosFenologicos {
    constructor(private readonly repo: RepositorioEstadosFenologicosEnMemoria) {}

    async listarPorCultivo(filtros: FiltrosConsultaEstadosFenologicos): Promise<EstadoFenologicoLectura[]> {
        const todos = await this.repo.buscarPorEmpresaYCultivo(
            new IdentificadorUuid(filtros.empresaId),
            new IdentificadorUuid(filtros.cultivoId),
        );
        const filtrados = filtros.estado ? todos.filter((e) => e.estado === filtros.estado) : todos;
        return filtrados.map((e) => ({
            id: e.id.valor,
            empresaId: e.empresaId.valor,
            cultivoId: e.cultivoId.valor,
            codigo: e.codigo.valor,
            nombre: e.nombre,
            descripcion: e.descripcion,
            orden: e.orden.valor,
            estado: e.estado,
        }));
    }

    async consultarPorId(empresaId: string, id: string): Promise<EstadoFenologicoLectura | null> {
        const estado = await this.repo.buscarPorId(new IdentificadorUuid(id));
        if (!estado || estado.empresaId.valor !== empresaId) {
            return null;
        }
        return {
            id: estado.id.valor,
            empresaId: estado.empresaId.valor,
            cultivoId: estado.cultivoId.valor,
            codigo: estado.codigo.valor,
            nombre: estado.nombre,
            descripcion: estado.descripcion,
            orden: estado.orden.valor,
            estado: estado.estado,
        };
    }
}

class VerificadorEmpresaFalso implements VerificadorEmpresa {
    private empresasActivas = new Set<string>();

    agregarEmpresaActiva(id: string): void {
        this.empresasActivas.add(id);
    }

    verificarEmpresaActiva(empresaId: string): Promise<boolean> {
        return Promise.resolve(this.empresasActivas.has(empresaId));
    }
}

class GeneradorIdsFalso implements GeneradorIdentificadores {
    generar(): string {
        return randomUUID();
    }
}

describe('T11 — Aplicación: Catálogo de Estados fenológicos (CUL-UC-013)', () => {
    let repoCultivos: RepositorioCultivosEnMemoria;
    let repoHabCultivos: RepositorioHabilitacionesCultivoEnMemoria;
    let repoEstados: RepositorioEstadosFenologicosEnMemoria;
    let consultaEstados: ConsultaEstadosFenologicosEnMemoria;
    let verificadorEmpresa: VerificadorEmpresaFalso;
    let generadorIds: GeneradorIdsFalso;

    let crearEstadoUC: CrearEstadoFenologicoCasoDeUso;
    let modificarEstadoUC: ModificarEstadoFenologicoCasoDeUso;
    let reordenarEstadosUC: ReordenarEstadosFenologicosCasoDeUso;
    let inactivarEstadoUC: InactivarEstadoFenologicoCasoDeUso;
    let listarEstadosUC: ListarEstadosFenologicosCasoDeUso;

    const empresaValidaId = randomUUID();

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'usr-admin',
        empresaId: empresaValidaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-013'],
    };

    const contextoSinPermiso: ContextoSolicitud = {
        solicitudId: 'sol-02',
        actorId: 'usr-capataz',
        empresaId: empresaValidaId,
        roles: ['CAPATAZ'],
        permisos: [],
    };

    let cultivoHabilitado: Cultivo;

    beforeEach(async () => {
        repoCultivos = new RepositorioCultivosEnMemoria();
        repoHabCultivos = new RepositorioHabilitacionesCultivoEnMemoria();
        repoEstados = new RepositorioEstadosFenologicosEnMemoria();
        consultaEstados = new ConsultaEstadosFenologicosEnMemoria(repoEstados);
        verificadorEmpresa = new VerificadorEmpresaFalso();
        verificadorEmpresa.agregarEmpresaActiva(empresaValidaId);
        generadorIds = new GeneradorIdsFalso();

        crearEstadoUC = new CrearEstadoFenologicoCasoDeUso(repoHabCultivos, repoEstados, verificadorEmpresa, generadorIds);
        modificarEstadoUC = new ModificarEstadoFenologicoCasoDeUso(repoEstados);
        reordenarEstadosUC = new ReordenarEstadosFenologicosCasoDeUso(repoEstados);
        inactivarEstadoUC = new InactivarEstadoFenologicoCasoDeUso(repoEstados);
        listarEstadosUC = new ListarEstadosFenologicosCasoDeUso(consultaEstados);

        cultivoHabilitado = Cultivo.crear({
            id: new IdentificadorUuid(randomUUID()),
            codigo: CodigoCultivo.crear('YERBA'),
            nombre: NombreCultivo.crear('Yerba'),
            estado: EstadoCultivo.ACTIVO,
        });
        await repoCultivos.guardar(cultivoHabilitado);

        await repoHabCultivos.guardar(
            HabilitacionCultivoEmpresa.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaValidaId),
                cultivoId: cultivoHabilitado.id,
                estado: EstadoHabilitacion.HABILITADA,
            }),
        );
    });

    describe('Crear Estados fenológicos (@CUL-UC-013)', () => {
        it('@CUL-UC-013 @AC-01: Crea un estado fenológico con orden y código válidos', async () => {
            const res = await crearEstadoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoHabilitado.id.valor,
                codigo: 'BROTACION',
                nombre: 'Brotación',
                orden: 1,
            });

            expect(res.id).toBeDefined();
            expect(res.codigo).toBe('BROTACION');
            expect(res.orden).toBe(1);
            expect(res.estado).toBe(EstadoFenologicoEntidad.ACTIVO);
        });

        it('@CUL-UC-013 @AC-02: Rechaza si el cultivo no está habilitado para la empresa con CUL_CULTIVO_NO_HABILITADO', async () => {
            await expect(
                crearEstadoUC.ejecutar({
                    contexto: contextoAdmin,
                    empresaId: empresaValidaId,
                    cultivoId: randomUUID(),
                    codigo: 'FLORACION',
                    nombre: 'Floración',
                    orden: 1,
                }),
            ).rejects.toThrow(ErrorCultivoNoHabilitado);
        });

        it('@CUL-UC-013 @AC-03: Rechaza duplicado de código o de orden', async () => {
            await crearEstadoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoHabilitado.id.valor,
                codigo: 'BROTACION',
                nombre: 'Brotación',
                orden: 1,
            });

            // Código duplicado
            await expect(
                crearEstadoUC.ejecutar({
                    contexto: contextoAdmin,
                    empresaId: empresaValidaId,
                    cultivoId: cultivoHabilitado.id.valor,
                    codigo: 'BROTACION',
                    nombre: 'Otra brotación',
                    orden: 2,
                }),
            ).rejects.toThrow(ErrorEstadoFenologicoInvalido);

            // Orden duplicado
            await expect(
                crearEstadoUC.ejecutar({
                    contexto: contextoAdmin,
                    empresaId: empresaValidaId,
                    cultivoId: cultivoHabilitado.id.valor,
                    codigo: 'FLORACION',
                    nombre: 'Floración',
                    orden: 1,
                }),
            ).rejects.toThrow(ErrorOrdenFenologicoInvalido);
        });

        it('Rechaza actor sin permiso con CUL_ACCESO_DENEGADO', async () => {
            await expect(
                crearEstadoUC.ejecutar({
                    contexto: contextoSinPermiso,
                    empresaId: empresaValidaId,
                    cultivoId: cultivoHabilitado.id.valor,
                    codigo: 'COSECHA',
                    nombre: 'Cosecha',
                    orden: 1,
                }),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });

    describe('Modificar, reordenar e inactivar (@CUL-UC-013)', () => {
        it('Modifica nombre y descripción conservando código y orden', async () => {
            const estado = await crearEstadoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoHabilitado.id.valor,
                codigo: 'INICIAL',
                nombre: 'Inicial',
                orden: 1,
            });

            const mod = await modificarEstadoUC.ejecutar({
                contexto: contextoAdmin,
                id: estado.id,
                nombre: 'Fase Inicial Modificada',
                descripcion: 'Detalle de la fase',
            });

            expect(mod.nombre).toBe('Fase Inicial Modificada');
            expect(mod.codigo).toBe('INICIAL');
            expect(mod.orden).toBe(1);
        });

        it('Reordena atómicamente estados fenológicos existentes', async () => {
            const e1 = await crearEstadoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoHabilitado.id.valor,
                codigo: 'FASE_1',
                nombre: 'Fase 1',
                orden: 1,
            });
            const e2 = await crearEstadoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoHabilitado.id.valor,
                codigo: 'FASE_2',
                nombre: 'Fase 2',
                orden: 2,
            });

            const reordenados = await reordenarEstadosUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoHabilitado.id.valor,
                items: [
                    { id: e1.id, nuevoOrden: 2 },
                    { id: e2.id, nuevoOrden: 1 },
                ],
            });

            expect(reordenados).toHaveLength(2);
            expect(reordenados[0].codigo).toBe('FASE_2');
            expect(reordenados[0].orden).toBe(1);
            expect(reordenados[1].codigo).toBe('FASE_1');
            expect(reordenados[1].orden).toBe(2);
        });

        it('Inactiva un estado fenológico (no se borra por CUL-BR-031)', async () => {
            const estado = await crearEstadoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoHabilitado.id.valor,
                codigo: 'SENESCENCIA',
                nombre: 'Senescencia',
                orden: 1,
            });

            const inactivo = await inactivarEstadoUC.ejecutar({
                contexto: contextoAdmin,
                id: estado.id,
            });

            expect(inactivo.estado).toBe(EstadoFenologicoEntidad.INACTIVO);
        });

        it('Consulta los estados fenológicos por cultivo de la empresa', async () => {
            await crearEstadoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoHabilitado.id.valor,
                codigo: 'E1',
                nombre: 'Estado 1',
                orden: 1,
            });

            const lista = await listarEstadosUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoHabilitado.id.valor,
            });

            expect(lista).toHaveLength(1);
            expect(lista[0].codigo).toBe('E1');
        });
    });
});
