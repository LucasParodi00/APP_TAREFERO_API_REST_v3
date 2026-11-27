import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { Cultivo } from '../../dominio/agregados/cultivo';
import { Variedad } from '../../dominio/agregados/variedad';
import { CodigoCultivo, CodigoVariedad } from '../../dominio/objetos-valor';
import { EstadoCultivo, EstadoVariedad } from '../../dominio/enumeraciones';
import { RepositorioCultivos, RepositorioVariedades } from '../../dominio/repositorios';
import { ErrorAccesoDenegado, ErrorCultivoDuplicado } from '../../dominio/errores';
import {
    CrearCultivoCasoDeUso,
    ModificarCultivoCasoDeUso,
    InactivarCultivoCasoDeUso,
    CrearVariedadCasoDeUso,
    ModificarVariedadCasoDeUso,
    InactivarVariedadCasoDeUso,
} from '../../aplicacion/comandos';

class DobleGeneradorId implements GeneradorIdentificadores {
    private contador = 1;
    generar(): string {
        const str = (this.contador++).toString().padStart(12, '0');
        return `018f0a00-0000-7000-8000-${str}`;
    }
}

class DobleRepositorioCultivos implements RepositorioCultivos {
    public cultivos = new Map<string, Cultivo>();

    guardar(cultivo: Cultivo): Promise<void> {
        this.cultivos.set(cultivo.id.valor, cultivo);
        return Promise.resolve();
    }

    buscarPorId(id: IdentificadorUuid): Promise<Cultivo | null> {
        return Promise.resolve(this.cultivos.get(id.valor) ?? null);
    }

    buscarPorCodigo(codigo: CodigoCultivo): Promise<Cultivo | null> {
        for (const c of this.cultivos.values()) {
            if (c.codigo.valor === codigo.valor) return Promise.resolve(c);
        }
        return Promise.resolve(null);
    }

    buscarPorNombreNormalizado(nombreNormalizado: string): Promise<Cultivo | null> {
        for (const c of this.cultivos.values()) {
            if (c.nombre.normalizar() === nombreNormalizado) return Promise.resolve(c);
        }
        return Promise.resolve(null);
    }

    tieneReferenciasHistoricas(_id: IdentificadorUuid): Promise<boolean> {
        void _id;
        return Promise.resolve(false);
    }
}

class DobleRepositorioVariedades implements RepositorioVariedades {
    public variedades = new Map<string, Variedad>();

    guardar(variedad: Variedad): Promise<void> {
        this.variedades.set(variedad.id.valor, variedad);
        return Promise.resolve();
    }

    buscarPorId(id: IdentificadorUuid): Promise<Variedad | null> {
        return Promise.resolve(this.variedades.get(id.valor) ?? null);
    }

    buscarPorCodigo(cultivoId: IdentificadorUuid, codigo: CodigoVariedad): Promise<Variedad | null> {
        for (const v of this.variedades.values()) {
            if (v.cultivoId.valor === cultivoId.valor && v.codigo.valor === codigo.valor) return Promise.resolve(v);
        }
        return Promise.resolve(null);
    }

    buscarPorNombreNormalizado(cultivoId: IdentificadorUuid, nombreNormalizado: string): Promise<Variedad | null> {
        for (const v of this.variedades.values()) {
            if (v.cultivoId.valor === cultivoId.valor && v.nombre.normalizar() === nombreNormalizado) return Promise.resolve(v);
        }
        return Promise.resolve(null);
    }

    listarPorCultivo(cultivoId: IdentificadorUuid): Promise<Variedad[]> {
        return Promise.resolve(Array.from(this.variedades.values()).filter((v) => v.cultivoId.valor === cultivoId.valor));
    }

    tieneReferenciasHistoricas(_id: IdentificadorUuid): Promise<boolean> {
        void _id;
        return Promise.resolve(false);
    }
}

describe('Aceptación @CUL-UC-001 — Catálogo Global de Cultivos y Variedades', () => {
    let repoCultivos: DobleRepositorioCultivos;
    let repoVariedades: DobleRepositorioVariedades;
    let generadorId: DobleGeneradorId;

    let casoCrearCultivo: CrearCultivoCasoDeUso;
    let casoModificarCultivo: ModificarCultivoCasoDeUso;
    let casoInactivarCultivo: InactivarCultivoCasoDeUso;
    let casoCrearVariedad: CrearVariedadCasoDeUso;
    let casoModificarVariedad: ModificarVariedadCasoDeUso;
    let casoInactivarVariedad: InactivarVariedadCasoDeUso;

    const contextoSuperAdmin: ContextoSolicitud = {
        solicitudId: 'sol-super-admin',
        actorId: '018f0a00-0000-7000-8000-000000000099',
        roles: ['SUPER_ADMINISTRADOR'],
        permisos: ['CUL-UC-001'],
    };

    const contextoSinPermisos: ContextoSolicitud = {
        solicitudId: 'sol-sin-permisos',
        actorId: '018f0a00-0000-7000-8000-000000000088',
        roles: ['OPERARIO'],
        permisos: [],
    };

    beforeEach(() => {
        repoCultivos = new DobleRepositorioCultivos();
        repoVariedades = new DobleRepositorioVariedades();
        generadorId = new DobleGeneradorId();

        casoCrearCultivo = new CrearCultivoCasoDeUso(repoCultivos, generadorId);
        casoModificarCultivo = new ModificarCultivoCasoDeUso(repoCultivos);
        casoInactivarCultivo = new InactivarCultivoCasoDeUso(repoCultivos);
        casoCrearVariedad = new CrearVariedadCasoDeUso(repoCultivos, repoVariedades, generadorId);
        casoModificarVariedad = new ModificarVariedadCasoDeUso(repoVariedades);
        casoInactivarVariedad = new InactivarVariedadCasoDeUso(repoVariedades);
    });

    it('flujo completo: crear cultivo -> agregar variedades -> modificar -> inactivar cultivo', async () => {
        // 1. Crear cultivo YERBA_MATE
        const cultivo = await casoCrearCultivo.ejecutar({
            contexto: contextoSuperAdmin,
            codigo: 'YERBA_MATE',
            nombre: 'Yerba Mate',
            descripcion: 'Ilex paraguariensis',
        });

        expect(cultivo.id).toBeDefined();
        expect(cultivo.codigo).toBe('YERBA_MATE');
        expect(cultivo.estado).toBe(EstadoCultivo.ACTIVO);

        // 2. Crear variedades
        const var1 = await casoCrearVariedad.ejecutar({
            contexto: contextoSuperAdmin,
            cultivoId: cultivo.id,
            codigo: 'CRIOLLA',
            nombre: 'Criolla Tradicional',
        });

        const var2 = await casoCrearVariedad.ejecutar({
            contexto: contextoSuperAdmin,
            cultivoId: cultivo.id,
            codigo: 'CLONAL',
            nombre: 'Clonal Selección',
        });

        expect(var1.codigo).toBe('CRIOLLA');
        expect(var2.codigo).toBe('CLONAL');
        expect(var1.estado).toBe(EstadoVariedad.ACTIVA);

        // 3. Modificar cultivo y variedad
        const cultivoMod = await casoModificarCultivo.ejecutar({
            contexto: contextoSuperAdmin,
            id: cultivo.id,
            descripcion: 'Yerba Mate argentina certificada',
        });
        expect(cultivoMod.descripcion).toBe('Yerba Mate argentina certificada');

        const variedadMod = await casoModificarVariedad.ejecutar({
            contexto: contextoSuperAdmin,
            id: var1.id,
            nombre: 'Criolla Tradicional Seleccionada',
        });
        expect(variedadMod.nombre).toBe('Criolla Tradicional Seleccionada');

        // 4. Inactivar variedad individualmente
        const var2Inactiva = await casoInactivarVariedad.ejecutar({
            contexto: contextoSuperAdmin,
            id: var2.id,
        });
        expect(var2Inactiva.estado).toBe(EstadoVariedad.INACTIVA);

        // 5. Inactivar cultivo completo
        const cultivoInactivo = await casoInactivarCultivo.ejecutar({
            contexto: contextoSuperAdmin,
            id: cultivo.id,
        });
        expect(cultivoInactivo.estado).toBe(EstadoCultivo.INACTIVO);
    });

    it('debe rechazar la creación de cultivos duplicados por código o nombre', async () => {
        await casoCrearCultivo.ejecutar({
            contexto: contextoSuperAdmin,
            codigo: 'TE',
            nombre: 'Té',
        });

        await expect(
            casoCrearCultivo.ejecutar({
                contexto: contextoSuperAdmin,
                codigo: 'TE',
                nombre: 'Té Negro',
            }),
        ).rejects.toThrow(ErrorCultivoDuplicado);

        await expect(
            casoCrearCultivo.ejecutar({
                contexto: contextoSuperAdmin,
                codigo: 'TE_VERDE',
                nombre: ' té ',
            }),
        ).rejects.toThrow(ErrorCultivoDuplicado);
    });

    it('debe denegar acceso si el actor carece de CUL-UC-001 y rol superadmin', async () => {
        await expect(
            casoCrearCultivo.ejecutar({
                contexto: contextoSinPermisos,
                codigo: 'MANDIOCA',
                nombre: 'Mandioca',
            }),
        ).rejects.toThrow(ErrorAccesoDenegado);
    });
});
