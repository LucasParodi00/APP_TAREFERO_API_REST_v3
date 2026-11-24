import { randomUUID } from 'crypto';
import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCultivo, EstadoHabilitacion, EstadoVariedad } from '../../dominio/enumeraciones';
import { ErrorAccesoDenegado, ErrorCultivoNoHabilitado, ErrorVariedadNoHabilitada } from '../../dominio/errores';
import { Cultivo, Variedad, HabilitacionCultivoEmpresa, HabilitacionVariedadEmpresa } from '../../dominio/agregados';
import { CodigoCultivo, CodigoVariedad, NombreCultivo, NombreVariedad } from '../../dominio/objetos-valor';
import {
    RepositorioCultivos,
    RepositorioVariedades,
    RepositorioHabilitacionesCultivo,
    RepositorioHabilitacionesVariedad,
} from '../../dominio/repositorios';
import { VerificadorEmpresa } from '../../aplicacion/puertos/verificador-empresa.puerto';
import {
    HabilitarCultivoEmpresaCasoDeUso,
    InhabilitarCultivoEmpresaCasoDeUso,
    HabilitarVariedadEmpresaCasoDeUso,
    InhabilitarVariedadEmpresaCasoDeUso,
} from '../../aplicacion/comandos';
import { ListarHabilitacionesProductivasCasoDeUso, ConsultaHabilitaciones } from '../../aplicacion/consultas';
import { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { HabilitacionCultivoLectura, HabilitacionVariedadLectura } from '../../aplicacion/modelos-lectura';

class ConsultaHabilitacionesEnMemoria implements ConsultaHabilitaciones {
    constructor(
        private readonly repoHabCultivos: RepositorioHabilitacionesCultivoEnMemoria,
        private readonly repoHabVariedades: RepositorioHabilitacionesVariedadEnMemoria,
    ) {}

    async listarCultivosHabilitados(
        criterios: CriteriosPaginacion,
        filtros: { empresaId: string; estado?: EstadoHabilitacion },
    ): Promise<ResultadoPaginado<HabilitacionCultivoLectura>> {
        const todos = await this.repoHabCultivos.buscarPorEmpresa(new IdentificadorUuid(filtros.empresaId));
        const filtrados = filtros.estado ? todos.filter((h) => h.estado === filtros.estado) : todos;
        return ResultadoPaginado.crear<HabilitacionCultivoLectura>(
            filtrados.map((h) => ({
                id: h.id.valor,
                empresaId: h.empresaId.valor,
                cultivoId: h.cultivoId.valor,
                cultivoCodigo: 'CULTIVO',
                cultivoNombre: 'Cultivo',
                estado: h.estado,
            })),
            filtrados.length,
            criterios,
        );
    }

    async listarVariedadesHabilitadas(
        criterios: CriteriosPaginacion,
        filtros: { empresaId: string; cultivoId?: string; estado?: EstadoHabilitacion },
    ): Promise<ResultadoPaginado<HabilitacionVariedadLectura>> {
        const todos = await this.repoHabVariedades.buscarPorEmpresa(new IdentificadorUuid(filtros.empresaId));
        let filtrados = todos;
        if (filtros.cultivoId) {
            filtrados = filtrados.filter((v) => v.cultivoId.valor === filtros.cultivoId);
        }
        if (filtros.estado) {
            filtrados = filtrados.filter((v) => v.estado === filtros.estado);
        }
        return ResultadoPaginado.crear<HabilitacionVariedadLectura>(
            filtrados.map((v) => ({
                id: v.id.valor,
                empresaId: v.empresaId.valor,
                variedadId: v.variedadId.valor,
                variedadCodigo: 'VARIEDAD',
                variedadNombre: 'Variedad',
                cultivoId: v.cultivoId.valor,
                estado: v.estado,
            })),
            filtrados.length,
            criterios,
        );
    }
}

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

class RepositorioVariedadesEnMemoria implements RepositorioVariedades {
    private readonly items: Map<string, Variedad> = new Map();

    guardar(variedad: Variedad): Promise<void> {
        this.items.set(variedad.id.valor, variedad);
        return Promise.resolve();
    }
    buscarPorId(id: IdentificadorUuid): Promise<Variedad | null> {
        return Promise.resolve(this.items.get(id.valor) ?? null);
    }
    buscarPorCodigo(cultivoId: IdentificadorUuid, codigo: { valor: string }): Promise<Variedad | null> {
        for (const item of this.items.values()) {
            if (item.cultivoId.equals(cultivoId) && item.codigo.valor === codigo.valor) {
                return Promise.resolve(item);
            }
        }
        return Promise.resolve(null);
    }
    buscarPorNombreNormalizado(cultivoId: IdentificadorUuid, nombreNormalizado: string): Promise<Variedad | null> {
        for (const item of this.items.values()) {
            if (item.cultivoId.equals(cultivoId) && item.nombre.normalizar() === nombreNormalizado) {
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

class RepositorioHabilitacionesVariedadEnMemoria implements RepositorioHabilitacionesVariedad {
    private readonly items: Map<string, HabilitacionVariedadEmpresa> = new Map();

    guardar(hab: HabilitacionVariedadEmpresa): Promise<void> {
        this.items.set(`${hab.empresaId.valor}_${hab.variedadId.valor}`, hab);
        return Promise.resolve();
    }
    buscarPorEmpresaYVariedad(
        empresaId: IdentificadorUuid,
        variedadId: IdentificadorUuid,
    ): Promise<HabilitacionVariedadEmpresa | null> {
        return Promise.resolve(this.items.get(`${empresaId.valor}_${variedadId.valor}`) ?? null);
    }
    buscarPorEmpresa(empresaId: IdentificadorUuid): Promise<HabilitacionVariedadEmpresa[]> {
        const res: HabilitacionVariedadEmpresa[] = [];
        for (const item of this.items.values()) {
            if (item.empresaId.equals(empresaId)) res.push(item);
        }
        return Promise.resolve(res);
    }
    buscarPorEmpresaYCultivo(empresaId: IdentificadorUuid, cultivoId: IdentificadorUuid): Promise<HabilitacionVariedadEmpresa[]> {
        const res: HabilitacionVariedadEmpresa[] = [];
        for (const item of this.items.values()) {
            if (item.empresaId.equals(empresaId) && item.cultivoId.equals(cultivoId)) res.push(item);
        }
        return Promise.resolve(res);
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

describe('T08 — Aplicación: Administrar habilitaciones por Empresa (CUL-UC-012)', () => {
    let repoCultivos: RepositorioCultivosEnMemoria;
    let repoVariedades: RepositorioVariedadesEnMemoria;
    let repoHabCultivos: RepositorioHabilitacionesCultivoEnMemoria;
    let repoHabVariedades: RepositorioHabilitacionesVariedadEnMemoria;
    let verificadorEmpresa: VerificadorEmpresaFalso;
    let generadorIds: GeneradorIdsFalso;

    let habilitarCultivoUC: HabilitarCultivoEmpresaCasoDeUso;
    let inhabilitarCultivoUC: InhabilitarCultivoEmpresaCasoDeUso;
    let habilitarVariedadUC: HabilitarVariedadEmpresaCasoDeUso;
    let inhabilitarVariedadUC: InhabilitarVariedadEmpresaCasoDeUso;

    const empresaValidaId = randomUUID();
    const otraEmpresaId = randomUUID();

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'usr-admin',
        empresaId: empresaValidaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-012'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-02',
        actorId: 'usr-capataz',
        empresaId: empresaValidaId,
        roles: ['CAPATAZ'],
        permisos: [],
    };

    let cultivoActivo: Cultivo;
    let cultivoInactivo: Cultivo;
    let variedadCultivoActivo: Variedad;

    beforeEach(async () => {
        repoCultivos = new RepositorioCultivosEnMemoria();
        repoVariedades = new RepositorioVariedadesEnMemoria();
        repoHabCultivos = new RepositorioHabilitacionesCultivoEnMemoria();
        repoHabVariedades = new RepositorioHabilitacionesVariedadEnMemoria();
        verificadorEmpresa = new VerificadorEmpresaFalso();
        verificadorEmpresa.agregarEmpresaActiva(empresaValidaId);
        generadorIds = new GeneradorIdsFalso();

        habilitarCultivoUC = new HabilitarCultivoEmpresaCasoDeUso(
            repoCultivos,
            repoHabCultivos,
            verificadorEmpresa,
            generadorIds,
        );
        inhabilitarCultivoUC = new InhabilitarCultivoEmpresaCasoDeUso(repoHabCultivos, verificadorEmpresa);
        habilitarVariedadUC = new HabilitarVariedadEmpresaCasoDeUso(
            repoCultivos,
            repoVariedades,
            repoHabCultivos,
            repoHabVariedades,
            verificadorEmpresa,
            generadorIds,
        );
        inhabilitarVariedadUC = new InhabilitarVariedadEmpresaCasoDeUso(repoHabVariedades, verificadorEmpresa);

        cultivoActivo = Cultivo.crear({
            id: new IdentificadorUuid(randomUUID()),
            codigo: CodigoCultivo.crear('YERBA'),
            nombre: NombreCultivo.crear('Yerba'),
            estado: EstadoCultivo.ACTIVO,
        });
        await repoCultivos.guardar(cultivoActivo);

        cultivoInactivo = Cultivo.crear({
            id: new IdentificadorUuid(randomUUID()),
            codigo: CodigoCultivo.crear('ALGODON'),
            nombre: NombreCultivo.crear('Algodón'),
            estado: EstadoCultivo.INACTIVO,
        });
        await repoCultivos.guardar(cultivoInactivo);

        variedadCultivoActivo = Variedad.crear({
            id: new IdentificadorUuid(randomUUID()),
            cultivoId: cultivoActivo.id,
            codigo: CodigoVariedad.crear('CRIOLLA'),
            nombre: NombreVariedad.crear('Criolla'),
            estado: EstadoVariedad.ACTIVA,
        });
        await repoVariedades.guardar(variedadCultivoActivo);
    });

    describe('Habilitar y inhabilitar Cultivos (@CUL-UC-012)', () => {
        it('@CUL-UC-012 @AC-01: Habilitar un Cultivo global ACTIVO para la Empresa', async () => {
            const hab = await habilitarCultivoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoActivo.id.valor,
            });

            expect(hab.empresaId).toBe(empresaValidaId);
            expect(hab.cultivoId).toBe(cultivoActivo.id.valor);
            expect(hab.estado).toBe(EstadoHabilitacion.HABILITADA);
        });

        it('Rechaza habilitar un Cultivo si es inactivo o inexistente con CUL_CULTIVO_NO_HABILITADO', async () => {
            await expect(
                habilitarCultivoUC.ejecutar({
                    contexto: contextoAdmin,
                    empresaId: empresaValidaId,
                    cultivoId: cultivoInactivo.id.valor,
                }),
            ).rejects.toThrow(ErrorCultivoNoHabilitado);

            await expect(
                habilitarCultivoUC.ejecutar({
                    contexto: contextoAdmin,
                    empresaId: empresaValidaId,
                    cultivoId: randomUUID(),
                }),
            ).rejects.toThrow(ErrorCultivoNoHabilitado);
        });

        it('@CUL-UC-012 @AC-04: Inhabilitar un Cultivo para la Empresa', async () => {
            await habilitarCultivoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoActivo.id.valor,
            });

            const inhabilitado = await inhabilitarCultivoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoActivo.id.valor,
            });

            expect(inhabilitado.estado).toBe(EstadoHabilitacion.INHABILITADA);
        });

        it('@CUL-UC-012 @AC-05: Rechaza actor sin permiso con CUL_ACCESO_DENEGADO', async () => {
            await expect(
                habilitarCultivoUC.ejecutar({
                    contexto: contextoCapataz,
                    empresaId: empresaValidaId,
                    cultivoId: cultivoActivo.id.valor,
                }),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('Rechaza si la Empresa contextual no coincide con el parámetro empresaId', async () => {
            await expect(
                habilitarCultivoUC.ejecutar({
                    contexto: contextoAdmin,
                    empresaId: otraEmpresaId,
                    cultivoId: cultivoActivo.id.valor,
                }),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });

    describe('Habilitar e inhabilitar Variedades (@CUL-UC-012)', () => {
        it('@CUL-UC-012 @AC-02: Habilitar una Variedad de un Cultivo habilitado para la Empresa', async () => {
            // Primero habilitamos el cultivo
            await habilitarCultivoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoActivo.id.valor,
            });

            const habVar = await habilitarVariedadUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                variedadId: variedadCultivoActivo.id.valor,
            });

            expect(habVar.empresaId).toBe(empresaValidaId);
            expect(habVar.variedadId).toBe(variedadCultivoActivo.id.valor);
            expect(habVar.estado).toBe(EstadoHabilitacion.HABILITADA);
        });

        it('@CUL-UC-012 @AC-03: Rechaza una Variedad si su Cultivo no está habilitado para la Empresa', async () => {
            // El cultivo NO está habilitado en la empresa
            await expect(
                habilitarVariedadUC.ejecutar({
                    contexto: contextoAdmin,
                    empresaId: empresaValidaId,
                    variedadId: variedadCultivoActivo.id.valor,
                }),
            ).rejects.toThrow(ErrorVariedadNoHabilitada);
        });

        it('Inhabilita una Variedad para la Empresa', async () => {
            await habilitarCultivoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoActivo.id.valor,
            });
            await habilitarVariedadUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                variedadId: variedadCultivoActivo.id.valor,
            });

            const inhabilitada = await inhabilitarVariedadUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                variedadId: variedadCultivoActivo.id.valor,
            });

            expect(inhabilitada.estado).toBe(EstadoHabilitacion.INHABILITADA);
        });
    });

    describe('Consultar habilitaciones (@CUL-UC-012)', () => {
        it('Lista los cultivos y variedades habilitados para la Empresa', async () => {
            const consulta = new ConsultaHabilitacionesEnMemoria(repoHabCultivos, repoHabVariedades);
            const listarUC = new ListarHabilitacionesProductivasCasoDeUso(consulta);

            await habilitarCultivoUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                cultivoId: cultivoActivo.id.valor,
            });
            await habilitarVariedadUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                variedadId: variedadCultivoActivo.id.valor,
            });

            const resCultivos = await listarUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                tipo: 'CULTIVO',
                paginacion: CriteriosPaginacion.crear({ limite: 10, desplazamiento: 0 }),
            });
            expect(resCultivos.datos).toHaveLength(1);

            const resVariedades = await listarUC.ejecutar({
                contexto: contextoAdmin,
                empresaId: empresaValidaId,
                tipo: 'VARIEDAD',
                paginacion: CriteriosPaginacion.crear({ limite: 10, desplazamiento: 0 }),
            });
            expect(resVariedades.datos).toHaveLength(1);
        });
    });
});
