import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { Cultivo } from '../../dominio/agregados/cultivo';
import { PerfilCultivo } from '../../dominio/agregados/perfil-cultivo';
import { VersionPerfilCultivo } from '../../dominio/entidades/version-perfil-cultivo';
import { CodigoCultivo, NombreCultivo } from '../../dominio/objetos-valor';
import { AlcancePerfil, DestinoCampoPerfil, EstadoVersionPerfil, TipoCampoPerfil } from '../../dominio/enumeraciones';
import { RepositorioCultivos, RepositorioHabilitacionesCultivo, RepositorioPerfilesCultivo } from '../../dominio/repositorios';
import { ResolvedorUnidad, VerificadorEmpresa, VerificadorLote } from '../../aplicacion/puertos';
import { ErrorUnidadInvalida, ErrorVersionPerfilInmutable } from '../../dominio/errores';
import {
    CrearPerfilCultivoCasoDeUso,
    CrearVersionPerfilCasoDeUso,
    ModificarBorradorPerfilCasoDeUso,
    PublicarVersionPerfilCasoDeUso,
    InactivarVersionPerfilCasoDeUso,
} from '../../aplicacion/comandos';

class DobleGeneradorId implements GeneradorIdentificadores {
    private contador = 1;
    generar(): string {
        const str = (this.contador++).toString().padStart(12, '0');
        return `018f0a00-0000-7000-8000-${str}`;
    }
}

class DobleRepoPerfiles implements RepositorioPerfilesCultivo {
    public perfiles = new Map<string, PerfilCultivo>();

    guardar(p: PerfilCultivo): Promise<void> {
        this.perfiles.set(p.id.valor, p);
        return Promise.resolve();
    }

    buscarPorId(id: IdentificadorUuid): Promise<PerfilCultivo | null> {
        return Promise.resolve(this.perfiles.get(id.valor) ?? null);
    }

    buscarPorIdParaActualizar(id: IdentificadorUuid): Promise<PerfilCultivo | null> {
        return this.buscarPorId(id);
    }

    buscarVersion(versionId: IdentificadorUuid): Promise<VersionPerfilCultivo | null> {
        for (const p of this.perfiles.values()) {
            const v = p.versiones.find((vers) => vers.id.valor === versionId.valor);
            if (v) return Promise.resolve(v);
        }
        return Promise.resolve(null);
    }

    buscarPorCultivoYAlcance(
        cultivoId: IdentificadorUuid,
        alcance: AlcancePerfil,
        empresaId?: IdentificadorUuid,
        loteId?: IdentificadorUuid,
    ): Promise<PerfilCultivo | null> {
        for (const p of this.perfiles.values()) {
            if (p.cultivoId.valor === cultivoId.valor && p.alcance === alcance) {
                if (empresaId && p.empresaId?.valor !== empresaId.valor) continue;
                if (loteId && p.loteId?.valor !== loteId.valor) continue;
                return Promise.resolve(p);
            }
        }
        return Promise.resolve(null);
    }
}

class DobleResolvedorUnidad implements ResolvedorUnidad {
    public unidadesValidas = new Set<string>(['018f0a00-0000-7000-8000-000000000001', '018f0a00-0000-7000-8000-000000000002']);

    resolverPorId(unidadId: string) {
        if (!this.unidadesValidas.has(unidadId)) return Promise.resolve(null);
        return Promise.resolve({
            id: unidadId,
            codigo: 'KG',
            simbolo: 'kg',
            magnitud: 'MASA',
            activa: true,
        });
    }
}

describe('Aceptación @CUL-UC-002 — Administración del Ciclo de Vida de Perfiles de Cultivo', () => {
    let repoPerfiles: DobleRepoPerfiles;
    let repoCultivos: RepositorioCultivos;
    let repoHabCultivo: RepositorioHabilitacionesCultivo;
    let verificadorEmpresa: VerificadorEmpresa;
    let verificadorLote: VerificadorLote;
    let resolvedorUnidad: DobleResolvedorUnidad;
    let generadorId: DobleGeneradorId;

    let casoCrearPerfil: CrearPerfilCultivoCasoDeUso;
    let casoCrearVersion: CrearVersionPerfilCasoDeUso;
    let casoModificarBorrador: ModificarBorradorPerfilCasoDeUso;
    let casoPublicarVersion: PublicarVersionPerfilCasoDeUso;
    let casoInactivarVersion: InactivarVersionPerfilCasoDeUso;

    const contextoSuperAdmin: ContextoSolicitud = {
        solicitudId: 'sol-super-admin',
        actorId: '018f0a00-0000-7000-8000-000000000099',
        roles: ['SUPER_ADMINISTRADOR'],
        permisos: ['CUL-UC-001', 'CUL-UC-002'],
    };

    let cultivoYerba: Cultivo;

    beforeEach(() => {
        repoPerfiles = new DobleRepoPerfiles();
        generadorId = new DobleGeneradorId();
        resolvedorUnidad = new DobleResolvedorUnidad();

        cultivoYerba = Cultivo.crear({
            id: new IdentificadorUuid(generadorId.generar()),
            codigo: CodigoCultivo.crear('YERBA_MATE'),
            nombre: NombreCultivo.crear('Yerba Mate'),
        });

        repoCultivos = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(cultivoYerba),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            buscarPorNombreNormalizado: jest.fn().mockResolvedValue(null),
            tieneReferenciasHistoricas: jest.fn().mockResolvedValue(false),
        };

        repoHabCultivo = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorEmpresaYCultivo: jest.fn().mockResolvedValue({}),
            buscarPorId: jest.fn().mockResolvedValue(null),
        };

        verificadorEmpresa = {
            verificarEmpresaActiva: jest.fn().mockResolvedValue(true),
        };
        verificadorLote = {
            verificarLoteActivoDeEmpresa: jest.fn().mockResolvedValue(true),
        };

        casoCrearPerfil = new CrearPerfilCultivoCasoDeUso(
            repoCultivos,
            repoHabCultivo,
            repoPerfiles,
            verificadorEmpresa,
            verificadorLote,
            generadorId,
        );
        casoCrearVersion = new CrearVersionPerfilCasoDeUso(repoPerfiles, generadorId);
        casoModificarBorrador = new ModificarBorradorPerfilCasoDeUso(repoPerfiles, resolvedorUnidad, generadorId);
        casoPublicarVersion = new PublicarVersionPerfilCasoDeUso(repoPerfiles);
        casoInactivarVersion = new InactivarVersionPerfilCasoDeUso(repoPerfiles);
    });

    it('flujo de ciclo de vida completo: crear perfil BASE -> editar borrador v1 -> publicar v1 -> derivar v2 -> publicar v2 -> inactivar v1', async () => {
        // 1. Crear Perfil BASE con versión 1 inicial
        const perfil = await casoCrearPerfil.ejecutar({
            contexto: contextoSuperAdmin,
            cultivoId: cultivoYerba.id.valor,
            alcance: AlcancePerfil.BASE,
            nombre: 'Perfil Base Yerba Mate',
            descripcion: 'Configuración estándar global de yerba mate',
        });

        expect(perfil.id).toBeDefined();
        expect(perfil.versiones).toHaveLength(1);
        const v1 = perfil.versiones[0];
        expect(v1.numero).toBe(1);
        expect(v1.estado).toBe(EstadoVersionPerfil.BORRADOR);

        // 2. Modificar borrador de la versión 1 agregando campos
        const v1Modificada = await casoModificarBorrador.ejecutar({
            contexto: contextoSuperAdmin,
            perfilId: perfil.id,
            versionId: v1.id,
            campos: [
                {
                    codigo: 'DENSIDAD_PLANTAS',
                    nombre: 'Densidad de plantas',
                    descripcion: 'Plantas por hectárea',
                    destino: DestinoCampoPerfil.IMPLANTACION,
                    tipo: TipoCampoPerfil.ENTERO,
                    requerido: true,
                    orden: 1,
                },
                {
                    codigo: 'PORCENTAJE_PALO',
                    nombre: 'Porcentaje de palo',
                    descripcion: 'Contenido de palo en hoja verde entregada',
                    destino: DestinoCampoPerfil.COSECHA,
                    tipo: TipoCampoPerfil.DECIMAL,
                    requerido: false,
                    orden: 2,
                    unidadId: '018f0a00-0000-7000-8000-000000000002',
                },
            ],
        });

        expect(v1Modificada.campos).toHaveLength(2);
        expect(v1Modificada.campos[0].codigo).toBe('DENSIDAD_PLANTAS');

        // 3. Publicar versión 1
        const v1Publicada = await casoPublicarVersion.ejecutar({
            contexto: contextoSuperAdmin,
            perfilId: perfil.id,
            versionId: v1.id,
        });
        expect(v1Publicada.estado).toBe(EstadoVersionPerfil.PUBLICADA);

        // 4. Inmutabilidad: Intentar modificar borrador sobre versión PUBLICADA debe fallar
        await expect(
            casoModificarBorrador.ejecutar({
                contexto: contextoSuperAdmin,
                perfilId: perfil.id,
                versionId: v1.id,
                campos: [],
            }),
        ).rejects.toThrow(ErrorVersionPerfilInmutable);

        // 5. Crear versión 2 con padre v1
        const v2 = await casoCrearVersion.ejecutar({
            contexto: contextoSuperAdmin,
            perfilId: perfil.id,
            versionPadreId: v1.id,
        });
        expect(v2.numero).toBe(2);
        expect(v2.estado).toBe(EstadoVersionPerfil.BORRADOR);

        // 6. Publicar versión 2
        const v2Publicada = await casoPublicarVersion.ejecutar({
            contexto: contextoSuperAdmin,
            perfilId: perfil.id,
            versionId: v2.id,
        });
        expect(v2Publicada.estado).toBe(EstadoVersionPerfil.PUBLICADA);

        // 7. Inactivar versión 1
        const v1Inactiva = await casoInactivarVersion.ejecutar({
            contexto: contextoSuperAdmin,
            perfilId: perfil.id,
            versionId: v1.id,
        });
        expect(v1Inactiva.estado).toBe(EstadoVersionPerfil.INACTIVA);
    });

    it('debe rechazar campos con unidad inexistente según catálogo ADR-0015', async () => {
        const perfil = await casoCrearPerfil.ejecutar({
            contexto: contextoSuperAdmin,
            cultivoId: cultivoYerba.id.valor,
            alcance: AlcancePerfil.BASE,
            nombre: 'Perfil Yerba',
        });

        const v1Id = perfil.versiones[0].id;

        await expect(
            casoModificarBorrador.ejecutar({
                contexto: contextoSuperAdmin,
                perfilId: perfil.id,
                versionId: v1Id,
                campos: [
                    {
                        codigo: 'CAMPO_UNIDAD_FANTASMA',
                        nombre: 'Campo Invalido',
                        destino: DestinoCampoPerfil.OBSERVACION,
                        tipo: TipoCampoPerfil.DECIMAL,
                        requerido: false,
                        orden: 1,
                        unidadId: '018f0a00-0000-7000-8000-999999999999',
                    },
                ],
            }),
        ).rejects.toThrow(ErrorUnidadInvalida);
    });
});
