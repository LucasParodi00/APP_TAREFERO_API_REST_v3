import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { Cultivo } from '../../dominio/agregados/cultivo';
import { Variedad } from '../../dominio/agregados/variedad';
import { HabilitacionCultivoEmpresa } from '../../dominio/agregados/habilitacion-cultivo-empresa';
import { HabilitacionVariedadEmpresa } from '../../dominio/agregados/habilitacion-variedad-empresa';
import { CodigoCultivo, CodigoVariedad, NombreCultivo, NombreVariedad } from '../../dominio/objetos-valor';
import { EstadoHabilitacion } from '../../dominio/enumeraciones';
import {
    RepositorioCultivos,
    RepositorioVariedades,
    RepositorioHabilitacionesCultivo,
    RepositorioHabilitacionesVariedad,
} from '../../dominio/repositorios';
import { VerificadorEmpresa } from '../../aplicacion/puertos';
import { ErrorAccesoDenegado, ErrorVariedadNoHabilitada } from '../../dominio/errores';
import {
    HabilitarCultivoEmpresaCasoDeUso,
    InhabilitarCultivoEmpresaCasoDeUso,
    HabilitarVariedadEmpresaCasoDeUso,
    InhabilitarVariedadEmpresaCasoDeUso,
} from '../../aplicacion/comandos';

class DobleGeneradorId implements GeneradorIdentificadores {
    private contador = 1;
    generar(): string {
        const str = (this.contador++).toString().padStart(12, '0');
        return `018f0a00-0000-7000-8000-${str}`;
    }
}

class DobleVerificadorEmpresa implements VerificadorEmpresa {
    public empresasActivas = new Set<string>();

    verificarEmpresaActiva(empresaId: string): Promise<boolean> {
        return Promise.resolve(this.empresasActivas.has(empresaId));
    }
}

class DobleRepoCultivos implements RepositorioCultivos {
    public cultivos = new Map<string, Cultivo>();
    guardar(c: Cultivo): Promise<void> {
        this.cultivos.set(c.id.valor, c);
        return Promise.resolve();
    }
    buscarPorId(id: IdentificadorUuid): Promise<Cultivo | null> {
        return Promise.resolve(this.cultivos.get(id.valor) ?? null);
    }
    buscarPorCodigo(): Promise<Cultivo | null> {
        return Promise.resolve(null);
    }
    buscarPorNombreNormalizado(): Promise<Cultivo | null> {
        return Promise.resolve(null);
    }
    tieneReferenciasHistoricas(): Promise<boolean> {
        return Promise.resolve(false);
    }
}

class DobleRepoVariedades implements RepositorioVariedades {
    public variedades = new Map<string, Variedad>();
    guardar(v: Variedad): Promise<void> {
        this.variedades.set(v.id.valor, v);
        return Promise.resolve();
    }
    buscarPorId(id: IdentificadorUuid): Promise<Variedad | null> {
        return Promise.resolve(this.variedades.get(id.valor) ?? null);
    }
    buscarPorCodigo(): Promise<Variedad | null> {
        return Promise.resolve(null);
    }
    buscarPorNombreNormalizado(): Promise<Variedad | null> {
        return Promise.resolve(null);
    }
    listarPorCultivo(c: IdentificadorUuid): Promise<Variedad[]> {
        return Promise.resolve(Array.from(this.variedades.values()).filter((v) => v.cultivoId.valor === c.valor));
    }
    tieneReferenciasHistoricas(): Promise<boolean> {
        return Promise.resolve(false);
    }
}

class DobleRepoHabCultivo implements RepositorioHabilitacionesCultivo {
    public habs = new Map<string, HabilitacionCultivoEmpresa>();
    guardar(h: HabilitacionCultivoEmpresa): Promise<void> {
        this.habs.set(`${h.empresaId.valor}:${h.cultivoId.valor}`, h);
        return Promise.resolve();
    }
    buscarPorEmpresaYCultivo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
    ): Promise<HabilitacionCultivoEmpresa | null> {
        return Promise.resolve(this.habs.get(`${empresaId.valor}:${cultivoId.valor}`) ?? null);
    }
    buscarPorId(id: IdentificadorUuid): Promise<HabilitacionCultivoEmpresa | null> {
        for (const h of this.habs.values()) {
            if (h.id.valor === id.valor) return Promise.resolve(h);
        }
        return Promise.resolve(null);
    }
    listarPorEmpresa(empresaId: IdentificadorUuid): Promise<HabilitacionCultivoEmpresa[]> {
        return Promise.resolve(Array.from(this.habs.values()).filter((h) => h.empresaId.valor === empresaId.valor));
    }
}

class DobleRepoHabVariedad implements RepositorioHabilitacionesVariedad {
    public habs = new Map<string, HabilitacionVariedadEmpresa>();
    guardar(h: HabilitacionVariedadEmpresa): Promise<void> {
        this.habs.set(`${h.empresaId.valor}:${h.variedadId.valor}`, h);
        return Promise.resolve();
    }
    buscarPorEmpresaYVariedad(
        empresaId: IdentificadorUuid,
        variedadId: IdentificadorUuid,
    ): Promise<HabilitacionVariedadEmpresa | null> {
        return Promise.resolve(this.habs.get(`${empresaId.valor}:${variedadId.valor}`) ?? null);
    }
    buscarPorId(id: IdentificadorUuid): Promise<HabilitacionVariedadEmpresa | null> {
        for (const h of this.habs.values()) {
            if (h.id.valor === id.valor) return Promise.resolve(h);
        }
        return Promise.resolve(null);
    }
    listarPorEmpresa(empresaId: IdentificadorUuid): Promise<HabilitacionVariedadEmpresa[]> {
        return Promise.resolve(Array.from(this.habs.values()).filter((h) => h.empresaId.valor === empresaId.valor));
    }
    listarPorEmpresaYCultivo(empresaId: IdentificadorUuid, cultivoId: IdentificadorUuid): Promise<HabilitacionVariedadEmpresa[]> {
        return Promise.resolve(
            Array.from(this.habs.values()).filter(
                (h) => h.empresaId.valor === empresaId.valor && h.cultivoId.valor === cultivoId.valor,
            ),
        );
    }
}

describe('Aceptación @CUL-UC-012 — Administración de Habilitaciones por Empresa', () => {
    let repoCultivos: DobleRepoCultivos;
    let repoVariedades: DobleRepoVariedades;
    let repoHabCultivo: DobleRepoHabCultivo;
    let repoHabVariedad: DobleRepoHabVariedad;
    let verificadorEmpresa: DobleVerificadorEmpresa;
    let generadorId: DobleGeneradorId;

    let casoHabilitarCultivo: HabilitarCultivoEmpresaCasoDeUso;
    let casoInhabilitarCultivo: InhabilitarCultivoEmpresaCasoDeUso;
    let casoHabilitarVariedad: HabilitarVariedadEmpresaCasoDeUso;
    let casoInhabilitarVariedad: InhabilitarVariedadEmpresaCasoDeUso;

    const empresaActivaId = '018f0a00-0000-7000-8000-000000000010';
    const otraEmpresaId = '018f0a00-0000-7000-8000-000000000020';

    const contextoAdminEmpresa: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: '018f0a00-0000-7000-8000-000000000001',
        empresaId: empresaActivaId,
        roles: ['ADMINISTRADOR_EMPRESA'],
        permisos: ['CUL-UC-012'],
    };

    let cultivoYerba: Cultivo;
    let variedadCriolla: Variedad;

    beforeEach(async () => {
        repoCultivos = new DobleRepoCultivos();
        repoVariedades = new DobleRepoVariedades();
        repoHabCultivo = new DobleRepoHabCultivo();
        repoHabVariedad = new DobleRepoHabVariedad();
        verificadorEmpresa = new DobleVerificadorEmpresa();
        generadorId = new DobleGeneradorId();

        verificadorEmpresa.empresasActivas.add(empresaActivaId);

        casoHabilitarCultivo = new HabilitarCultivoEmpresaCasoDeUso(
            repoCultivos,
            repoHabCultivo,
            verificadorEmpresa,
            generadorId,
        );
        casoInhabilitarCultivo = new InhabilitarCultivoEmpresaCasoDeUso(repoHabCultivo, verificadorEmpresa, repoCultivos);
        casoHabilitarVariedad = new HabilitarVariedadEmpresaCasoDeUso(
            repoCultivos,
            repoVariedades,
            repoHabCultivo,
            repoHabVariedad,
            verificadorEmpresa,
            generadorId,
        );
        casoInhabilitarVariedad = new InhabilitarVariedadEmpresaCasoDeUso(repoHabVariedad, verificadorEmpresa, repoVariedades);

        cultivoYerba = Cultivo.crear({
            id: new IdentificadorUuid(generadorId.generar()),
            codigo: CodigoCultivo.crear('YERBA_MATE'),
            nombre: NombreCultivo.crear('Yerba Mate'),
        });
        await repoCultivos.guardar(cultivoYerba);

        variedadCriolla = Variedad.crear({
            id: new IdentificadorUuid(generadorId.generar()),
            cultivoId: cultivoYerba.id,
            codigo: CodigoVariedad.crear('CRIOLLA'),
            nombre: NombreVariedad.crear('Criolla Tradicional'),
        });
        await repoVariedades.guardar(variedadCriolla);
    });

    it('flujo completo: habilitar cultivo -> habilitar variedad -> inhabilitar variedad -> inhabilitar cultivo', async () => {
        // 1. Habilitar Cultivo
        const habCultivo = await casoHabilitarCultivo.ejecutar({
            contexto: contextoAdminEmpresa,
            empresaId: empresaActivaId,
            cultivoId: cultivoYerba.id.valor,
        });
        expect(habCultivo.estado).toBe(EstadoHabilitacion.HABILITADA);

        // 2. Habilitar Variedad
        const habVar = await casoHabilitarVariedad.ejecutar({
            contexto: contextoAdminEmpresa,
            empresaId: empresaActivaId,
            variedadId: variedadCriolla.id.valor,
        });
        expect(habVar.estado).toBe(EstadoHabilitacion.HABILITADA);

        // 3. Inhabilitar Variedad
        const habVarInh = await casoInhabilitarVariedad.ejecutar({
            contexto: contextoAdminEmpresa,
            empresaId: empresaActivaId,
            variedadId: variedadCriolla.id.valor,
        });
        expect(habVarInh.estado).toBe(EstadoHabilitacion.INHABILITADA);

        // 4. Inhabilitar Cultivo
        const habCultivoInh = await casoInhabilitarCultivo.ejecutar({
            contexto: contextoAdminEmpresa,
            empresaId: empresaActivaId,
            cultivoId: cultivoYerba.id.valor,
        });
        expect(habCultivoInh.estado).toBe(EstadoHabilitacion.INHABILITADA);
    });

    it('debe rechazar habilitar variedad si el cultivo padre no está habilitado en la empresa', async () => {
        await expect(
            casoHabilitarVariedad.ejecutar({
                contexto: contextoAdminEmpresa,
                empresaId: empresaActivaId,
                variedadId: variedadCriolla.id.valor,
            }),
        ).rejects.toThrow(ErrorVariedadNoHabilitada);
    });

    it('debe rechazar habilitación si la empresa está inactiva', async () => {
        const empresaInactivaId = '018f0a00-0000-7000-8000-000000000099';
        const ctx: ContextoSolicitud = {
            solicitudId: 'sol-super',
            actorId: '018f0a00-0000-7000-8000-000000000002',
            roles: ['SUPER_ADMINISTRADOR'],
            permisos: ['CUL-UC-012'],
        };

        await expect(
            casoHabilitarCultivo.ejecutar({
                contexto: ctx,
                empresaId: empresaInactivaId,
                cultivoId: cultivoYerba.id.valor,
            }),
        ).rejects.toThrow(ErrorAccesoDenegado);
    });

    it('debe impedir a un administrador de empresa operar habilitaciones de otra empresa (cross-tenant)', async () => {
        await expect(
            casoHabilitarCultivo.ejecutar({
                contexto: contextoAdminEmpresa,
                empresaId: otraEmpresaId,
                cultivoId: cultivoYerba.id.valor,
            }),
        ).rejects.toThrow(ErrorAccesoDenegado);
    });
});
