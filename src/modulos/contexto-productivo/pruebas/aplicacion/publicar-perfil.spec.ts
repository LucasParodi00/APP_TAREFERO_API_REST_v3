import { randomUUID } from 'crypto';
import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import {
    AlcancePerfil,
    EstadoCultivo,
    EstadoVersionPerfil,
    DestinoCampoPerfil,
    TipoCampoPerfil,
} from '../../dominio/enumeraciones';
import { ErrorUnidadInvalida, ErrorVersionPerfilInmutable } from '../../dominio/errores';
import { Cultivo, PerfilCultivo, HabilitacionCultivoEmpresa } from '../../dominio/agregados';
import { VersionPerfilCultivo } from '../../dominio/entidades/version-perfil-cultivo';
import { CodigoCultivo, NombreCultivo } from '../../dominio/objetos-valor';
import { RepositorioCultivos, RepositorioPerfilesCultivo, RepositorioHabilitacionesCultivo } from '../../dominio/repositorios';
import { VerificadorEmpresa } from '../../aplicacion/puertos/verificador-empresa.puerto';
import { VerificadorLote } from '../../aplicacion/puertos/verificador-lote.puerto';
import { InfoUnidadLectura, ResolvedorUnidad } from '../../aplicacion/puertos/resolvedor-unidad.puerto';
import {
    CrearPerfilCultivoCasoDeUso,
    ModificarBorradorPerfilCasoDeUso,
    PublicarVersionPerfilCasoDeUso,
    InactivarVersionPerfilCasoDeUso,
} from '../../aplicacion/comandos';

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
    tieneReferenciasHistoricas(_id: IdentificadorUuid): Promise<boolean> {
        void _id;
        return Promise.resolve(false);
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
    verificarLoteActivoDeEmpresa(): Promise<boolean> {
        return Promise.resolve(true);
    }
}

class ResolvedorUnidadFalso implements ResolvedorUnidad {
    private unidades = new Map<string, InfoUnidadLectura>();

    agregarUnidad(info: InfoUnidadLectura): void {
        this.unidades.set(info.id, info);
    }

    resolverPorId(unidadId: string): Promise<InfoUnidadLectura | null> {
        return Promise.resolve(this.unidades.get(unidadId) ?? null);
    }
}

class GeneradorIdsFalso implements GeneradorIdentificadores {
    generar(): string {
        return randomUUID();
    }
}

describe('T10 — Aplicación: Edición de BORRADOR, publicación e inactivación (CUL-UC-002)', () => {
    let repoCultivos: RepositorioCultivosEnMemoria;
    let repoHabCultivos: RepositorioHabilitacionesCultivoEnMemoria;
    let repoPerfiles: RepositorioPerfilesEnMemoria;
    let verificadorEmpresa: VerificadorEmpresaFalso;
    let verificadorLote: VerificadorLoteFalso;
    let resolvedorUnidad: ResolvedorUnidadFalso;
    let generadorIds: GeneradorIdsFalso;

    let crearPerfilUC: CrearPerfilCultivoCasoDeUso;
    let modificarBorradorUC: ModificarBorradorPerfilCasoDeUso;
    let publicarVersionUC: PublicarVersionPerfilCasoDeUso;
    let inactivarVersionUC: InactivarVersionPerfilCasoDeUso;

    const empresaValidaId = randomUUID();
    const unidadKgId = randomUUID();
    const unidadInactivaId = randomUUID();

    const contextoSuperAdmin: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'usr-superadmin',
        roles: ['SUPER_ADMINISTRADOR'],
        permisos: ['CUL-UC-001', 'CUL-UC-002'],
    };

    let cultivo: Cultivo;

    beforeEach(async () => {
        repoCultivos = new RepositorioCultivosEnMemoria();
        repoHabCultivos = new RepositorioHabilitacionesCultivoEnMemoria();
        repoPerfiles = new RepositorioPerfilesEnMemoria();
        verificadorEmpresa = new VerificadorEmpresaFalso();
        verificadorEmpresa.agregarEmpresaActiva(empresaValidaId);
        verificadorLote = new VerificadorLoteFalso();
        resolvedorUnidad = new ResolvedorUnidadFalso();
        generadorIds = new GeneradorIdsFalso();

        resolvedorUnidad.agregarUnidad({
            id: unidadKgId,
            codigo: 'KILOGRAMO',
            simbolo: 'kg',
            magnitud: 'MASA',
            activa: true,
        });
        resolvedorUnidad.agregarUnidad({
            id: unidadInactivaId,
            codigo: 'GRAMO',
            simbolo: 'g',
            magnitud: 'MASA',
            activa: false,
        });

        crearPerfilUC = new CrearPerfilCultivoCasoDeUso(
            repoCultivos,
            repoHabCultivos,
            repoPerfiles,
            verificadorEmpresa,
            verificadorLote,
            generadorIds,
        );
        modificarBorradorUC = new ModificarBorradorPerfilCasoDeUso(repoPerfiles, resolvedorUnidad, generadorIds);
        publicarVersionUC = new PublicarVersionPerfilCasoDeUso(repoPerfiles);
        inactivarVersionUC = new InactivarVersionPerfilCasoDeUso(repoPerfiles);

        cultivo = Cultivo.crear({
            id: new IdentificadorUuid(randomUUID()),
            codigo: CodigoCultivo.crear('YERBA'),
            nombre: NombreCultivo.crear('Yerba'),
            estado: EstadoCultivo.ACTIVO,
        });
        await repoCultivos.guardar(cultivo);
    });

    describe('Modificar BORRADOR (@CUL-UC-002)', () => {
        it('Permite modificar campos en un borrador con unidades válidas', async () => {
            const perfil = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Base',
            });
            const versionBorradorId = perfil.versiones[0].id;

            const versionModificada = await modificarBorradorUC.ejecutar({
                contexto: contextoSuperAdmin,
                perfilId: perfil.id,
                versionId: versionBorradorId,
                campos: [
                    {
                        codigo: 'PESO_KG',
                        nombre: 'Peso en kilogramos',
                        destino: DestinoCampoPerfil.COSECHA,
                        tipo: TipoCampoPerfil.DECIMAL,
                        requerido: true,
                        orden: 1,
                        unidadId: unidadKgId,
                    },
                ],
            });

            expect(versionModificada.campos).toHaveLength(1);
            expect(versionModificada.campos[0].unidadId).toBe(unidadKgId);
        });

        it('Rechaza campo DECIMAL con unidad inexistente o inactiva con CUL_UNIDAD_INVALIDA', async () => {
            const perfil = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Base',
            });
            const versionBorradorId = perfil.versiones[0].id;

            await expect(
                modificarBorradorUC.ejecutar({
                    contexto: contextoSuperAdmin,
                    perfilId: perfil.id,
                    versionId: versionBorradorId,
                    campos: [
                        {
                            codigo: 'PESO',
                            nombre: 'Peso',
                            destino: DestinoCampoPerfil.COSECHA,
                            tipo: TipoCampoPerfil.DECIMAL,
                            requerido: true,
                            orden: 1,
                            unidadId: unidadInactivaId,
                        },
                    ],
                }),
            ).rejects.toThrow(ErrorUnidadInvalida);
        });

        it('Rechaza modificar una versión que ya ha sido publicada con CUL_VERSION_PERFIL_INMUTABLE', async () => {
            const perfil = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Base',
            });
            const versionId = perfil.versiones[0].id;

            await publicarVersionUC.ejecutar({
                contexto: contextoSuperAdmin,
                perfilId: perfil.id,
                versionId,
            });

            await expect(
                modificarBorradorUC.ejecutar({
                    contexto: contextoSuperAdmin,
                    perfilId: perfil.id,
                    versionId,
                    campos: [],
                }),
            ).rejects.toThrow(ErrorVersionPerfilInmutable);
        });
    });

    describe('Publicar e inactivar versiones (@CUL-UC-002)', () => {
        it('@CUL-UC-002 @AC-06: Publicar borrador pasa a PUBLICADA', async () => {
            const perfil = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Base',
            });
            const v1Id = perfil.versiones[0].id;

            const publicada = await publicarVersionUC.ejecutar({
                contexto: contextoSuperAdmin,
                perfilId: perfil.id,
                versionId: v1Id,
            });

            expect(publicada.estado).toBe(EstadoVersionPerfil.PUBLICADA);
        });

        it('@CUL-UC-002 @AC-07: Publicar nueva versión pasa la anterior publicada a INACTIVA', async () => {
            const perfil = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Base',
            });
            const v1Id = perfil.versiones[0].id;
            await publicarVersionUC.ejecutar({
                contexto: contextoSuperAdmin,
                perfilId: perfil.id,
                versionId: v1Id,
            });

            // Creamos v2 borrador
            const entidadPerfil = await repoPerfiles.buscarPorId(new IdentificadorUuid(perfil.id));
            const v2 = entidadPerfil!.crearBorrador();
            await repoPerfiles.guardar(entidadPerfil!);

            // Publicamos v2
            const v2Publicada = await publicarVersionUC.ejecutar({
                contexto: contextoSuperAdmin,
                perfilId: perfil.id,
                versionId: v2.id.valor,
            });
            expect(v2Publicada.estado).toBe(EstadoVersionPerfil.PUBLICADA);

            // Verificamos que v1 quedó INACTIVA
            const entidadRecargada = await repoPerfiles.buscarPorId(new IdentificadorUuid(perfil.id));
            const v1Recargada = entidadRecargada!.obtenerVersion(new IdentificadorUuid(v1Id));
            expect(v1Recargada!.estado).toBe(EstadoVersionPerfil.INACTIVA);
        });

        it('Inactiva una versión explícitamente', async () => {
            const perfil = await crearPerfilUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id.valor,
                alcance: AlcancePerfil.BASE,
                nombre: 'Base',
            });
            const v1Id = perfil.versiones[0].id;

            const inactivada = await inactivarVersionUC.ejecutar({
                contexto: contextoSuperAdmin,
                perfilId: perfil.id,
                versionId: v1Id,
            });
            expect(inactivada.estado).toBe(EstadoVersionPerfil.INACTIVA);
        });
    });
});
