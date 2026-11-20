import { randomUUID } from 'crypto';
import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCultivo, EstadoVariedad } from '../../dominio/enumeraciones';
import {
    ErrorCultivoDuplicado,
    ErrorVariedadInvalida,
    ErrorAccesoDenegado,
    ErrorCultivoNoEncontrado,
    ErrorVariedadNoEncontrada,
} from '../../dominio/errores';
import { Cultivo, Variedad } from '../../dominio/agregados';
import { RepositorioCultivos, RepositorioVariedades } from '../../dominio/repositorios';
import {
    CrearCultivoCasoDeUso,
    ModificarCultivoCasoDeUso,
    InactivarCultivoCasoDeUso,
    CrearVariedadCasoDeUso,
    ModificarVariedadCasoDeUso,
    InactivarVariedadCasoDeUso,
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

class GeneradorIdsFalso implements GeneradorIdentificadores {
    generar(): string {
        return randomUUID();
    }
}

describe('T07 — Aplicación: Administrar catálogo productivo global (CUL-UC-001)', () => {
    let repoCultivos: RepositorioCultivosEnMemoria;
    let repoVariedades: RepositorioVariedadesEnMemoria;
    let generadorIds: GeneradorIdsFalso;

    let crearCultivoUC: CrearCultivoCasoDeUso;
    let modificarCultivoUC: ModificarCultivoCasoDeUso;
    let inactivarCultivoUC: InactivarCultivoCasoDeUso;
    let crearVariedadUC: CrearVariedadCasoDeUso;
    let modificarVariedadUC: ModificarVariedadCasoDeUso;
    let inactivarVariedadUC: InactivarVariedadCasoDeUso;

    const contextoSuperAdmin: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'usr-superadmin',
        roles: ['SUPER_ADMINISTRADOR'],
        permisos: ['CUL-UC-001'],
    };

    const contextoSinPermiso: ContextoSolicitud = {
        solicitudId: 'sol-02',
        actorId: 'usr-admin',
        roles: ['ADMINISTRADOR'],
        permisos: [],
    };

    beforeEach(() => {
        repoCultivos = new RepositorioCultivosEnMemoria();
        repoVariedades = new RepositorioVariedadesEnMemoria();
        generadorIds = new GeneradorIdsFalso();

        crearCultivoUC = new CrearCultivoCasoDeUso(repoCultivos, generadorIds);
        modificarCultivoUC = new ModificarCultivoCasoDeUso(repoCultivos);
        inactivarCultivoUC = new InactivarCultivoCasoDeUso(repoCultivos);

        crearVariedadUC = new CrearVariedadCasoDeUso(repoCultivos, repoVariedades, generadorIds);
        modificarVariedadUC = new ModificarVariedadCasoDeUso(repoVariedades);
        inactivarVariedadUC = new InactivarVariedadCasoDeUso(repoVariedades);
    });

    describe('Cultivos (@CUL-UC-001)', () => {
        it('@CUL-UC-001 @AC-01: Crea un Cultivo global canónico no duplicado', async () => {
            const res = await crearCultivoUC.ejecutar({
                contexto: contextoSuperAdmin,
                codigo: 'YERBA_MATE',
                nombre: 'Yerba Mate',
                descripcion: 'Ilex paraguariensis',
            });

            expect(res.id).toBeDefined();
            expect(res.codigo).toBe('YERBA_MATE');
            expect(res.nombre).toBe('Yerba Mate');
            expect(res.estado).toBe(EstadoCultivo.ACTIVO);
        });

        it('@CUL-UC-001 @AC-02: Rechaza un duplicado de código o nombre normalizado con CUL_CULTIVO_DUPLICADO', async () => {
            await crearCultivoUC.ejecutar({
                contexto: contextoSuperAdmin,
                codigo: 'TE_NEGRO',
                nombre: 'Té Negro',
            });

            // Mismo código
            await expect(
                crearCultivoUC.ejecutar({
                    contexto: contextoSuperAdmin,
                    codigo: 'TE_NEGRO',
                    nombre: 'Otro Nombre',
                }),
            ).rejects.toThrow(ErrorCultivoDuplicado);

            // Mismo nombre normalizado
            await expect(
                crearCultivoUC.ejecutar({
                    contexto: contextoSuperAdmin,
                    codigo: 'OTRO_CODIGO',
                    nombre: '  té   negro  ',
                }),
            ).rejects.toThrow(ErrorCultivoDuplicado);
        });

        it('@CUL-UC-001 @AC-03: Rechaza actor sin permiso con CUL_ACCESO_DENEGADO', async () => {
            await expect(
                crearCultivoUC.ejecutar({
                    contexto: contextoSinPermiso,
                    codigo: 'SOJA',
                    nombre: 'Soja',
                }),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('Permite modificar datos de cultivo y luego inactivarlo', async () => {
            const creado = await crearCultivoUC.ejecutar({
                contexto: contextoSuperAdmin,
                codigo: 'TABACO',
                nombre: 'Tabaco',
            });

            const modificado = await modificarCultivoUC.ejecutar({
                contexto: contextoSuperAdmin,
                id: creado.id,
                nombre: 'Tabaco Criollo',
                descripcion: 'Tabaco de Misiones',
            });
            expect(modificado.nombre).toBe('Tabaco Criollo');

            const inactivado = await inactivarCultivoUC.ejecutar({
                contexto: contextoSuperAdmin,
                id: creado.id,
            });
            expect(inactivado.estado).toBe(EstadoCultivo.INACTIVO);
        });
    });

    describe('Variedades (@CUL-UC-001)', () => {
        it('Crea una variedad para un cultivo existente', async () => {
            const cultivo = await crearCultivoUC.ejecutar({
                contexto: contextoSuperAdmin,
                codigo: 'YERBA',
                nombre: 'Yerba',
            });

            const variedad = await crearVariedadUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id,
                codigo: 'CRIOLLA',
                nombre: 'Criolla',
            });

            expect(variedad.id).toBeDefined();
            expect(variedad.cultivoId).toBe(cultivo.id);
            expect(variedad.codigo).toBe('CRIOLLA');
            expect(variedad.estado).toBe(EstadoVariedad.ACTIVA);
        });

        it('Rechaza variedad para cultivo inexistente o duplicada dentro del mismo cultivo', async () => {
            await expect(
                crearVariedadUC.ejecutar({
                    contexto: contextoSuperAdmin,
                    cultivoId: randomUUID(),
                    codigo: 'VAR_1',
                    nombre: 'Var 1',
                }),
            ).rejects.toThrow(ErrorCultivoNoEncontrado);

            const cultivo = await crearCultivoUC.ejecutar({
                contexto: contextoSuperAdmin,
                codigo: 'MANDIOCA',
                nombre: 'Mandioca',
            });

            await crearVariedadUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id,
                codigo: 'BLANCA',
                nombre: 'Blanca',
            });

            await expect(
                crearVariedadUC.ejecutar({
                    contexto: contextoSuperAdmin,
                    cultivoId: cultivo.id,
                    codigo: 'BLANCA',
                    nombre: 'Otra blanca',
                }),
            ).rejects.toThrow(ErrorVariedadInvalida);
        });

        it('Lanza ErrorVariedadNoEncontrada si se intenta modificar una inexistente', async () => {
            await expect(
                modificarVariedadUC.ejecutar({
                    contexto: contextoSuperAdmin,
                    id: randomUUID(),
                    nombre: 'Fantasma',
                }),
            ).rejects.toThrow(ErrorVariedadNoEncontrada);
        });

        it('Permite modificar e inactivar variedad', async () => {
            const cultivo = await crearCultivoUC.ejecutar({
                contexto: contextoSuperAdmin,
                codigo: 'PINO',
                nombre: 'Pino',
            });

            const variedad = await crearVariedadUC.ejecutar({
                contexto: contextoSuperAdmin,
                cultivoId: cultivo.id,
                codigo: 'TAEDA',
                nombre: 'Taeda',
            });

            const mod = await modificarVariedadUC.ejecutar({
                contexto: contextoSuperAdmin,
                id: variedad.id,
                nombre: 'Pinus Taeda',
            });
            expect(mod.nombre).toBe('Pinus Taeda');

            const inact = await inactivarVariedadUC.ejecutar({
                contexto: contextoSuperAdmin,
                id: variedad.id,
            });
            expect(inact.estado).toBe(EstadoVariedad.INACTIVA);
        });
    });
});
