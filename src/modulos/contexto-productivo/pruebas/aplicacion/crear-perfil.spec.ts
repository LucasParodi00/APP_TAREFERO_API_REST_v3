import { randomUUID } from 'crypto';
import {
    ContextoSolicitud,
    GeneradorIdentificadores,
    CriteriosPaginacion,
    ResultadoPaginado,
} from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import {
    AlcancePerfil,
    EstadoCultivo,
    EstadoHabilitacion,
    EstadoVersionPerfil,
    DestinoCampoPerfil,
    TipoCampoPerfil,
} from '../../dominio/enumeraciones';
import { ErrorCultivoNoHabilitado, ErrorPerfilIncompatible } from '../../dominio/errores';
import { Cultivo, PerfilCultivo, HabilitacionCultivoEmpresa } from '../../dominio/agregados';
import { VersionPerfilCultivo } from '../../dominio/entidades/version-perfil-cultivo';
import { CodigoCultivo, NombreCultivo } from '../../dominio/objetos-valor';
import { RepositorioCultivos, RepositorioPerfilesCultivo, RepositorioHabilitacionesCultivo } from '../../dominio/repositorios';
import { VerificadorEmpresa } from '../../aplicacion/puertos/verificador-empresa.puerto';
import { VerificadorLote } from '../../aplicacion/puertos/verificador-lote.puerto';
import { ConsultaPerfiles, FiltrosConsultaPerfiles } from '../../aplicacion/consultas/consulta-perfiles.puerto';
import { PerfilResumenLectura, PerfilDetalleLectura, VersionPerfilLectura } from '../../aplicacion/modelos-lectura';
import { CrearPerfilCultivoCasoDeUso, CrearVersionPerfilCasoDeUso } from '../../aplicacion/comandos';
import { ConsultarPerfilCasoDeUso, ListarPerfilesCasoDeUso } from '../../aplicacion/consultas';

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

class RepositorioPerfilesEnMemoria implements RepositorioPerfilesCultivo {
    private readonly items: Map<string, PerfilCultivo> = new Map();

    obtenerTodos(): PerfilCultivo[] {
        return Array.from(this.items.values());
    }

    obtenerPorIdDirecto(id: string): PerfilCultivo | undefined {
        return this.items.get(id);
    }

    guardar(perfil: PerfilCultivo): Promise<void> {
        this.items.set(perfil.id.valor, perfil);
        return Promise.resolve();
    }
    buscarPorId(id: IdentificadorUuid): Promise<PerfilCultivo | null> {
        return Promise.resolve(this.items.get(id.valor) ?? null);
    }
    buscarPorCultivoYAlcance(
        cultivoId: IdentificadorUuid,
        alcance: AlcancePerfil,
        empresaId?: IdentificadorUuid,
        loteId?: IdentificadorUuid,
    ): Promise<PerfilCultivo[]> {
        const res: PerfilCultivo[] = [];
        for (const item of this.items.values()) {
            if (item.cultivoId.equals(cultivoId) && item.alcance === alcance) {
                if (empresaId && (!item.empresaId || !item.empresaId.equals(empresaId))) continue;
                if (loteId && (!item.loteId || !item.loteId.equals(loteId))) continue;
                res.push(item);
            }
        }
        return Promise.resolve(res);
    }
    buscarPorVersionId(versionId: IdentificadorUuid): Promise<PerfilCultivo | null> {
        for (const item of this.items.values()) {
            if (item.obtenerVersion(versionId)) return Promise.resolve(item);
        }
        return Promise.resolve(null);
    }
    buscarPorIdParaActualizar(id: IdentificadorUuid): Promise<PerfilCultivo | null> {
        return this.buscarPorId(id);
    }
    buscarVersion(versionId: IdentificadorUuid): Promise<VersionPerfilCultivo | null> {
        for (const item of this.items.values()) {
            const v = item.obtenerVersion(versionId);
            if (v) return Promise.resolve(v);
        }
        return Promise.resolve(null);
    }
    tieneReferenciasHistoricas(_id: IdentificadorUuid): Promise<boolean> {
        void _id;
        return Promise.resolve(false);
    }
}

class ConsultaPerfilesEnMemoria implements ConsultaPerfiles {
    constructor(private readonly repo: RepositorioPerfilesEnMemoria) {}

    consultarPorId(id: string): Promise<PerfilDetalleLectura | null> {
        const item = this.repo.obtenerPorIdDirecto(id);
        if (!item) return Promise.resolve(null);
        return Promise.resolve({
            id: item.id.valor,
            cultivoId: item.cultivoId.valor,
            alcance: item.alcance,
            empresaId: item.empresaId?.valor ?? null,
            loteId: item.loteId?.valor ?? null,
            nombre: item.nombre,
            descripcion: item.descripcion,
            versiones: item.versiones.map((v) => ({
                id: v.id.valor,
                perfilId: item.id.valor,
                numero: v.numero,
                estado: v.estado,
                versionPadreId: v.versionPadreId?.valor ?? null,
                campos: v.campos.map((c) => ({
                    id: c.id.valor,
                    versionPerfilId: v.id.valor,
                    codigo: c.codigo.valor,
                    nombre: c.nombre,
                    descripcion: c.descripcion,
                    destino: c.destino,
                    tipo: c.tipo,
                    obligatorio: c.obligatorio,
                    unidadId: c.unidadId?.valor ?? null,
                    validaciones: c.validaciones ? (c.validaciones.obtenerConfiguracion() as Record<string, unknown>) : null,
                })),
            })),
        });
    }

    listar(criterios: CriteriosPaginacion, filtros?: FiltrosConsultaPerfiles): Promise<ResultadoPaginado<PerfilResumenLectura>> {
        let items = this.repo.obtenerTodos();
        if (filtros?.cultivoId) items = items.filter((p) => p.cultivoId.valor === filtros.cultivoId);
        if (filtros?.alcance) items = items.filter((p) => p.alcance === filtros.alcance);
        if (filtros?.empresaId) items = items.filter((p) => p.empresaId?.valor === filtros.empresaId);
        if (filtros?.loteId) items = items.filter((p) => p.loteId?.valor === filtros.loteId);

        const res: PerfilResumenLectura[] = items.map((p) => {
            const pub = p.obtenerVersionPublicada();
            return {
                id: p.id.valor,
                cultivoId: p.cultivoId.valor,
                alcance: p.alcance,
                empresaId: p.empresaId?.valor ?? null,
                loteId: p.loteId?.valor ?? null,
                nombre: p.nombre,
                versionPublicadaNumero: pub?.numero ?? null,
            };
        });

        return Promise.resolve(ResultadoPaginado.crear<PerfilResumenLectura>(res, res.length, criterios));
    }

    consultarVersion(perfilId: string, versionId: string): Promise<VersionPerfilLectura | null> {
        const item = this.repo.obtenerPorIdDirecto(perfilId);
        if (!item) return Promise.resolve(null);
        const v = item.obtenerVersion(new IdentificadorUuid(versionId));
        if (!v) return Promise.resolve(null);
        return Promise.resolve({
            id: v.id.valor,
            perfilId: item.id.valor,
            numero: v.numero,
            estado: v.estado,
            versionPadreId: v.versionPadreId?.valor ?? null,
            campos: v.campos.map((c) => ({
                id: c.id.valor,
                versionPerfilId: v.id.valor,
                codigo: c.codigo.valor,
                nombre: c.nombre,
                descripcion: c.descripcion,
                destino: c.destino,
                tipo: c.tipo,
                obligatorio: c.obligatorio,
                unidadId: c.unidadId?.valor ?? null,
                validaciones: c.validaciones ? (c.validaciones.obtenerConfiguracion() as Record<string, unknown>) : null,
            })),
        });
    }

    consultarVersionPorNumero(perfilId: string, numero: number): Promise<VersionPerfilLectura | null> {
        const item = this.repo.obtenerPorIdDirecto(perfilId);
        if (!item) return Promise.resolve(null);
        const v = item.versiones.find((vers) => vers.numero === numero);
        if (!v) return Promise.resolve(null);
        return this.consultarVersion(perfilId, v.id.valor);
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

class VerificadorLoteFalso implements VerificadorLote {
    private lotes = new Map<string, { empresaId: string; activo: boolean }>();

    agregarLote(id: string, empresaId: string, activo = true): void {
        this.lotes.set(id, { empresaId, activo });
    }

    verificarLoteActivoDeEmpresa(loteId: string, empresaId: string): Promise<boolean> {
        const lote = this.lotes.get(loteId);
        if (!lote) return Promise.resolve(false);
        return Promise.resolve(lote.empresaId === empresaId && lote.activo);
    }
}

class GeneradorIdsFalso implements GeneradorIdentificadores {
    generar(): string {
        return randomUUID();
    }
}

describe('T09 — Aplicación: Creación y consulta de Perfiles y versiones (CUL-UC-002)', () => {
    let repoCultivos: RepositorioCultivosEnMemoria;
    let repoHabCultivos: RepositorioHabilitacionesCultivoEnMemoria;
    let repoPerfiles: RepositorioPerfilesEnMemoria;
    let consultaPerfiles: ConsultaPerfilesEnMemoria;
    let verificadorEmpresa: VerificadorEmpresaFalso;
    let verificadorLote: VerificadorLoteFalso;
    let generadorIds: GeneradorIdsFalso;

    let crearPerfilUC: CrearPerfilCultivoCasoDeUso;
    let crearVersionUC: CrearVersionPerfilCasoDeUso;
    let consultarPerfilUC: ConsultarPerfilCasoDeUso;
    let listarPerfilesUC: ListarPerfilesCasoDeUso;

    const empresaValidaId = randomUUID();
    const loteValidoId = randomUUID();

    const contextoSuperAdmin: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'usr-superadmin',
        roles: ['SUPER_ADMINISTRADOR'],
        permisos: ['CUL-UC-001', 'CUL-UC-002'],
    };

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-02',
        actorId: 'usr-admin',
        empresaId: empresaValidaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-002'],
    };

    let cultivo: Cultivo;

    beforeEach(async () => {
        repoCultivos = new RepositorioCultivosEnMemoria();
        repoHabCultivos = new RepositorioHabilitacionesCultivoEnMemoria();
        repoPerfiles = new RepositorioPerfilesEnMemoria();
        consultaPerfiles = new ConsultaPerfilesEnMemoria(repoPerfiles);
        verificadorEmpresa = new VerificadorEmpresaFalso();
        verificadorEmpresa.agregarEmpresaActiva(empresaValidaId);
        verificadorLote = new VerificadorLoteFalso();
        verificadorLote.agregarLote(loteValidoId, empresaValidaId, true);
        generadorIds = new GeneradorIdsFalso();

        crearPerfilUC = new CrearPerfilCultivoCasoDeUso(
            repoCultivos,
            repoHabCultivos,
            repoPerfiles,
            verificadorEmpresa,
            verificadorLote,
            generadorIds,
        );
        crearVersionUC = new CrearVersionPerfilCasoDeUso(repoPerfiles, generadorIds);
        consultarPerfilUC = new ConsultarPerfilCasoDeUso(consultaPerfiles);
        listarPerfilesUC = new ListarPerfilesCasoDeUso(consultaPerfiles);

        cultivo = Cultivo.crear({
            id: new IdentificadorUuid(randomUUID()),
            codigo: CodigoCultivo.crear('YERBA'),
            nombre: NombreCultivo.crear('Yerba'),
            estado: EstadoCultivo.ACTIVO,
        });
        await repoCultivos.guardar(cultivo);

        // Habilitamos el cultivo para la empresa
        await repoHabCultivos.guardar(
            HabilitacionCultivoEmpresa.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaValidaId),
                cultivoId: cultivo.id,
                estado: EstadoHabilitacion.HABILITADA,
            }),
        );
    });

    describe('Creación de Perfiles BASE, EMPRESA y LOTE', () => {
        it('SuperAdmin crea un Perfil BASE con versión borrador inicial', async () => {
            const perfil = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Perfil Base Yerba Mate',
                descripcion: 'Configuración estándar global',
                campos: [
                    {
                        codigo: 'RENDIMIENTO_ESTIMADO',
                        nombre: 'Rendimiento estimado',
                        destino: DestinoCampoPerfil.COSECHA,
                        tipo: TipoCampoPerfil.ENTERO,
                        requerido: false,
                        orden: 1,
                    },
                ],
            });

            expect(perfil.id).toBeDefined();
            expect(perfil.alcance).toBe(AlcancePerfil.BASE);
            expect(perfil.versiones).toHaveLength(1);
            expect(perfil.versiones[0].numero).toBe(1);
            expect(perfil.versiones[0].estado).toBe(EstadoVersionPerfil.BORRADOR);
            expect(perfil.versiones[0].campos).toHaveLength(1);
        });

        it('Admin crea un Perfil especialización EMPRESA si el cultivo está habilitado', async () => {
            // Creamos primero el perfil base
            const base = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Base',
            });
            const versionBaseId = base.versiones[0].id;

            const perfilEmpresa = await crearPerfilUC.ejecutar({
                contexto: contextoAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.EMPRESA,
                empresaId: empresaValidaId,
                nombre: 'Perfil Empresa Yerba',
                versionPadreId: versionBaseId,
            });

            expect(perfilEmpresa.alcance).toBe(AlcancePerfil.EMPRESA);
            expect(perfilEmpresa.empresaId).toBe(empresaValidaId);
            expect(perfilEmpresa.versiones[0].versionPadreId).toBe(versionBaseId);
        });

        it('Rechaza perfil EMPRESA si el cultivo no está habilitado para la empresa con CUL_CULTIVO_NO_HABILITADO', async () => {
            const otroCultivo = Cultivo.crear({
                id: new IdentificadorUuid(randomUUID()),
                codigo: CodigoCultivo.crear('TE'),
                nombre: NombreCultivo.crear('Té'),
                estado: EstadoCultivo.ACTIVO,
            });
            await repoCultivos.guardar(otroCultivo);

            await expect(
                crearPerfilUC.ejecutar({
                    contexto: contextoAdmin,
                    cultivoId: otroCultivo.id.valor,
                    alcance: AlcancePerfil.EMPRESA,
                    empresaId: empresaValidaId,
                    nombre: 'Perfil Té Empresa',
                }),
            ).rejects.toThrow(ErrorCultivoNoHabilitado);
        });

        it('Admin crea un Perfil LOTE con lote activo verificado', async () => {
            const base = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Base',
            });

            const perfilLote = await crearPerfilUC.ejecutar({
                contexto: contextoAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.LOTE,
                empresaId: empresaValidaId,
                loteId: loteValidoId,
                nombre: 'Perfil Lote 12',
                versionPadreId: base.versiones[0].id,
            });

            expect(perfilLote.alcance).toBe(AlcancePerfil.LOTE);
            expect(perfilLote.loteId).toBe(loteValidoId);
        });

        it('Rechaza perfil LOTE si el lote no existe', async () => {
            await expect(
                crearPerfilUC.ejecutar({
                    contexto: contextoAdmin,
                    cultivoId: cultivo.id.valor,
                    alcance: AlcancePerfil.LOTE,
                    empresaId: empresaValidaId,
                    loteId: randomUUID(),
                    nombre: 'Perfil Lote Inexistente',
                }),
            ).rejects.toThrow(ErrorPerfilIncompatible);
        });
    });

    describe('Crear versiones de un Perfil existente', () => {
        it('Impide crear un nuevo borrador si ya existe uno', async () => {
            const base = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Base',
            });

            // La v1 ya está en BORRADOR
            await expect(
                crearVersionUC.ejecutar({
                    contexto: contextoSuperAdmin,
                    perfilId: base.id,
                }),
            ).rejects.toThrow(ErrorPerfilIncompatible);
        });
    });

    describe('Consultas de Perfiles', () => {
        it('Permite consultar un perfil por id y listarlos paginados', async () => {
            const base = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Base Global',
            });

            const det = await consultarPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                id: base.id,
            });
            expect(det.nombre).toBe('Base Global');

            const lista = await listarPerfilesUC.ejecutar({
                contexto: contextoSuperAdmin,
                criterios: CriteriosPaginacion.crear({ limite: 10, desplazamiento: 0 }),
            });
            expect(lista.datos).toHaveLength(1);
        });
    });
});
