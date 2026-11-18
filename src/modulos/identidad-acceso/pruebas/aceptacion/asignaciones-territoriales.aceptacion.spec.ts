import { AsignarCapatazAChacra } from '../../aplicacion/comandos/asignar-capataz-a-chacra.caso-de-uso';
import { InactivarAsignacionTerritorial } from '../../aplicacion/comandos/inactivar-asignacion-territorial.caso-de-uso';
import { ReactivarAsignacionTerritorial } from '../../aplicacion/comandos/reactivar-asignacion-territorial.caso-de-uso';
import { ConsultarAsignacionTerritorial } from '../../aplicacion/consultas/consultar-asignacion-territorial.caso-de-uso';
import { ListarAsignacionesTerritoriales } from '../../aplicacion/consultas/listar-asignaciones-territoriales.caso-de-uso';
import { ResolverAlcanceTerritorialVigente } from '../../aplicacion/consultas/resolver-alcance-territorial-vigente.caso-de-uso';
import { RepositorioAsignacionesTerritoriales } from '../../dominio/repositorios/repositorio-asignaciones-territoriales';
import { RepositorioCuentasEmpresa } from '../../dominio/repositorios/repositorio-cuentas-empresa';
import {
    ConsultaAsignacionesTerritoriales,
    FiltrosListarAsignacionesTerritoriales,
    ResultadoListadoAsignacionesTerritoriales,
    AsignacionTerritorialLectura,
} from '../../aplicacion/puertos/consulta-asignaciones-territoriales.puerto';
import { ResolvedorChacra, ChacraAcceso } from '../../aplicacion/puertos/resolvedor-chacra.puerto';
import { AsignacionTerritorialCapataz } from '../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { CuentaEmpresa } from '../../dominio/entidades/cuenta-empresa.entidad';
import { RolCodigo } from '../../dominio/enumeraciones/rol-codigo.enum';
import { EstadoCuenta } from '../../dominio/enumeraciones/estado-cuenta.enum';
import { CanalAcceso } from '../../dominio/enumeraciones/canal-acceso.enum';
import { CorreoAcceso } from '../../dominio/objetos-valor/correo-acceso.vo';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { NombreMostrado } from '../../dominio/objetos-valor/nombre-mostrado.vo';
import { AccesoDenegado } from '../../aplicacion/errores/errores-aplicacion';
import {
    EmpresaFueraDeAlcance,
    CuentaCapatazNoDisponible,
    ChacraNoDisponible,
    AsignacionTerritorialExistente,
    TransicionAsignacionTerritorialInvalida,
    ValidacionTerritorialNoDisponible,
    AsignacionTerritorialNoEncontrada,
    AsignacionTerritorialFueraDeAlcance,
    EliminacionAsignacionTerritorialNoPermitida,
} from '../../dominio/errores/errores-identidad-acceso';

describe('Aceptación — Asignaciones Territoriales de Capataz (ACC-TASK-006, PLAN-ACC-0002)', () => {
    const EMPRESA_ID = '01933b45-1234-7000-8000-000000000001';
    const OTRA_EMPRESA_ID = '01933b45-1234-7000-8000-000000000099';
    const ACTOR_ADMIN_ID = '01933b45-1234-7000-8000-000000000010';
    const CUENTA_CAPATAZ_ID = '01933b45-1234-7000-8000-000000000020';
    const CUENTA_OTRO_CAPATAZ_ID = '01933b45-1234-7000-8000-000000000021';
    const CHACRA_1_ID = '01933b45-1234-7000-8000-000000000030';
    const CHACRA_2_ID = '01933b45-1234-7000-8000-000000000031';
    const CHACRA_OTRA_EMPRESA_ID = '01933b45-1234-7000-8000-000000000032';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: ACTOR_ADMIN_ID,
        empresaId: EMPRESA_ID,
        roles: ['ADMINISTRADOR'],
        permisos: ['ACC-UC-013', 'ACC-UC-014', 'ACC-UC-015', 'ACC-UC-016', 'ACC-UC-017'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-capataz',
        actorId: CUENTA_CAPATAZ_ID,
        cuentaEmpresaId: CUENTA_CAPATAZ_ID,
        empresaId: EMPRESA_ID,
        roles: ['CAPATAZ'],
        permisos: ['ACC-UC-016', 'ACC-UC-017'],
    };

    const contextoSinPermiso: ContextoSolicitud = {
        solicitudId: 'sol-anon',
        actorId: 'usuario-sin-permiso',
        empresaId: EMPRESA_ID,
        roles: ['OPERARIO'],
        permisos: [],
    };

    // Adaptadores en memoria para aceptación
    class RepositorioAsignacionesMemoria implements RepositorioAsignacionesTerritoriales {
        public storage = new Map<string, AsignacionTerritorialCapataz>();

        async guardar(asignacion: AsignacionTerritorialCapataz): Promise<void> {
            this.storage.set(asignacion.id, asignacion);
        }

        async buscarPorId(id: string, empresaId: string): Promise<AsignacionTerritorialCapataz | null> {
            const found = this.storage.get(id);
            if (!found || found.empresaId !== empresaId) return null;
            return found;
        }

        async buscarPorCuentaYChacra(
            cuentaEmpresaId: string,
            chacraId: string,
            empresaId: string,
        ): Promise<AsignacionTerritorialCapataz | null> {
            for (const asig of this.storage.values()) {
                if (
                    asig.empresaId === empresaId &&
                    asig.cuentaEmpresaId === cuentaEmpresaId &&
                    asig.chacraId === chacraId
                ) {
                    return asig;
                }
            }
            return null;
        }
    }

    class RepositorioCuentasMemoria implements RepositorioCuentasEmpresa {
        public cuentas = new Map<string, CuentaEmpresa>();

        async guardar(cuenta: CuentaEmpresa): Promise<void> {
            this.cuentas.set(cuenta.id, cuenta);
        }

        async buscarPorId(id: string, empresaId: string): Promise<CuentaEmpresa | null> {
            const cuenta = this.cuentas.get(id);
            if (!cuenta || cuenta.empresaId !== empresaId) return null;
            return cuenta;
        }

        async buscarPorCorreo(): Promise<CuentaEmpresa | null> {
            return null;
        }
        async buscarPorEmpleadoId(): Promise<CuentaEmpresa | null> {
            return null;
        }
        async contarActivasPorEmpresa(): Promise<number> {
            return this.cuentas.size;
        }
    }

    class ConsultaAsignacionesMemoria implements ConsultaAsignacionesTerritoriales {
        constructor(private readonly repo: RepositorioAsignacionesMemoria) {}

        async consultarPorId(
            empresaId: string,
            asignacionId: string,
            cuentaEmpresaIdFiltro?: string,
        ): Promise<AsignacionTerritorialLectura | null> {
            const asig = await this.repo.buscarPorId(asignacionId, empresaId);
            if (!asig) return null;
            if (cuentaEmpresaIdFiltro && asig.cuentaEmpresaId !== cuentaEmpresaIdFiltro) return null;
            return {
                id: asig.id,
                empresaId: asig.empresaId,
                cuentaEmpresaId: asig.cuentaEmpresaId,
                chacraId: asig.chacraId,
                estado: asig.estado,
                version: asig.version,
                creadoEn: asig.creadoEn,
                actualizadoEn: asig.actualizadoEn,
            };
        }

        async listar(
            empresaId: string,
            filtros: FiltrosListarAsignacionesTerritoriales,
        ): Promise<ResultadoListadoAsignacionesTerritoriales> {
            let matches = Array.from(this.repo.storage.values()).filter(
                (a) => a.empresaId === empresaId,
            );

            if (filtros.cuentaEmpresaId) {
                matches = matches.filter((a) => a.cuentaEmpresaId === filtros.cuentaEmpresaId);
            }
            if (filtros.chacraId) {
                matches = matches.filter((a) => a.chacraId === filtros.chacraId);
            }
            if (filtros.estado) {
                matches = matches.filter((a) => a.estado === filtros.estado);
            }

            const total = matches.length;
            const slice = matches.slice(
                filtros.desplazamiento,
                filtros.desplazamiento + filtros.limite,
            );

            return {
                datos: slice.map((a) => ({
                    id: a.id,
                    empresaId: a.empresaId,
                    cuentaEmpresaId: a.cuentaEmpresaId,
                    chacraId: a.chacraId,
                    estado: a.estado,
                    version: a.version,
                    creadoEn: a.creadoEn,
                    actualizadoEn: a.actualizadoEn,
                })),
                paginacion: {
                    total,
                    limite: filtros.limite,
                    desplazamiento: filtros.desplazamiento,
                },
            };
        }

        async resolverChacrasActivas(
            empresaId: string,
            cuentaEmpresaId: string,
        ): Promise<string[]> {
            const matches = Array.from(this.repo.storage.values())
                .filter(
                    (a) =>
                        a.empresaId === empresaId &&
                        a.cuentaEmpresaId === cuentaEmpresaId &&
                        a.estado === EstadoAsignacionTerritorial.ACTIVA,
                )
                .map((a) => a.chacraId);

            return matches.sort((a, b) => a.localeCompare(b));
        }
    }

    class ResolvedorChacraMemoria implements ResolvedorChacra {
        public chacras = new Map<string, ChacraAcceso>();
        public falla = false;

        async resolverPorId(chacraId: string): Promise<ChacraAcceso | null> {
            if (this.falla) {
                throw new ValidacionTerritorialNoDisponible('TER no disponible');
            }
            return this.chacras.get(chacraId) ?? null;
        }
    }

    let repoAsignaciones: RepositorioAsignacionesMemoria;
    let repoCuentas: RepositorioCuentasMemoria;
    let consultaAsignaciones: ConsultaAsignacionesMemoria;
    let resolvedorChacra: ResolvedorChacraMemoria;

    let ucAsignar: AsignarCapatazAChacra;
    let ucInactivar: InactivarAsignacionTerritorial;
    let ucReactivar: ReactivarAsignacionTerritorial;
    let ucConsultar: ConsultarAsignacionTerritorial;
    let ucListar: ListarAsignacionesTerritoriales;
    let ucResolverAlcance: ResolverAlcanceTerritorialVigente;

    beforeEach(() => {
        repoAsignaciones = new RepositorioAsignacionesMemoria();
        repoCuentas = new RepositorioCuentasMemoria();
        consultaAsignaciones = new ConsultaAsignacionesMemoria(repoAsignaciones);
        resolvedorChacra = new ResolvedorChacraMemoria();

        // Cargar cuentas iniciales
        const cuentaCapataz = CuentaEmpresa.crear({
            id: CUENTA_CAPATAZ_ID,
            empresaId: EMPRESA_ID,
            nombreMostrado: NombreMostrado.crear('Capataz Juan'),
            correoAcceso: CorreoAcceso.crear('juan@yerbatera.com'),
            credencialHash: 'hash',
            roles: [RolCodigo.CAPATAZ],
            accesoWeb: false,
            accesoMovil: true,
            empleadoId: '01933b45-1234-7000-8000-000000000050',
        });
        repoCuentas.cuentas.set(CUENTA_CAPATAZ_ID, cuentaCapataz);

        const cuentaOtroCapataz = CuentaEmpresa.crear({
            id: CUENTA_OTRO_CAPATAZ_ID,
            empresaId: EMPRESA_ID,
            nombreMostrado: NombreMostrado.crear('Capataz Pedro'),
            correoAcceso: CorreoAcceso.crear('pedro@yerbatera.com'),
            credencialHash: 'hash',
            roles: [RolCodigo.CAPATAZ],
            accesoWeb: false,
            accesoMovil: true,
            empleadoId: '01933b45-1234-7000-8000-000000000051',
        });
        repoCuentas.cuentas.set(CUENTA_OTRO_CAPATAZ_ID, cuentaOtroCapataz);

        // Cargar chacras en TER
        resolvedorChacra.chacras.set(CHACRA_1_ID, {
            id: CHACRA_1_ID,
            empresaId: EMPRESA_ID,
            estado: 'ACTIVA',
        });
        resolvedorChacra.chacras.set(CHACRA_2_ID, {
            id: CHACRA_2_ID,
            empresaId: EMPRESA_ID,
            estado: 'ACTIVA',
        });
        resolvedorChacra.chacras.set(CHACRA_OTRA_EMPRESA_ID, {
            id: CHACRA_OTRA_EMPRESA_ID,
            empresaId: OTRA_EMPRESA_ID,
            estado: 'ACTIVA',
        });

        ucAsignar = new AsignarCapatazAChacra(repoAsignaciones, repoCuentas, resolvedorChacra);
        ucInactivar = new InactivarAsignacionTerritorial(repoAsignaciones);
        ucReactivar = new ReactivarAsignacionTerritorial(repoAsignaciones, repoCuentas, resolvedorChacra);
        ucConsultar = new ConsultarAsignacionTerritorial(consultaAsignaciones);
        ucListar = new ListarAsignacionesTerritoriales(consultaAsignaciones);
        ucResolverAlcance = new ResolverAlcanceTerritorialVigente(repoCuentas, consultaAsignaciones);
    });

    describe('ACC-UC-013 — Asignar una Chacra a un Capataz', () => {
        it('@ACC-UC-013 @AC-01 Asignar una Chacra activa a un Capataz activo', async () => {
            const res = await ucAsignar.ejecutar(
                { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                contextoAdmin,
            );
            expect(res.estado).toBe(EstadoAsignacionTerritorial.ACTIVA);
            expect(res.cuentaEmpresaId).toBe(CUENTA_CAPATAZ_ID);
            expect(res.chacraId).toBe(CHACRA_1_ID);
            expect(res.version).toBe(1);
        });

        it('@ACC-UC-013 @AC-02 Denegar la asignación a un actor sin permiso', async () => {
            await expect(
                ucAsignar.ejecutar(
                    { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(AccesoDenegado);
        });

        it('@ACC-UC-013 @AC-03 Rechazar una Cuenta no disponible como Capataz', async () => {
            const cuentaSuspendida = repoCuentas.cuentas.get(CUENTA_CAPATAZ_ID)!;
            cuentaSuspendida.suspender();

            await expect(
                ucAsignar.ejecutar(
                    { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                    contextoAdmin,
                ),
            ).rejects.toThrow(CuentaCapatazNoDisponible);
        });

        it('@ACC-UC-013 @AC-04 Rechazar una Chacra no disponible', async () => {
            // Chacra de otra empresa
            await expect(
                ucAsignar.ejecutar(
                    { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_OTRA_EMPRESA_ID },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ChacraNoDisponible);

            // Chacra inactiva en TER
            resolvedorChacra.chacras.set('chacra-inactiva', {
                id: 'chacra-inactiva',
                empresaId: EMPRESA_ID,
                estado: 'INACTIVA',
            });
            await expect(
                ucAsignar.ejecutar(
                    { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: 'chacra-inactiva' },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ChacraNoDisponible);
        });

        it('@ACC-UC-013 @AC-05 Impedir otra asignación para el mismo par', async () => {
            await ucAsignar.ejecutar(
                { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                contextoAdmin,
            );

            await expect(
                ucAsignar.ejecutar(
                    { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                    contextoAdmin,
                ),
            ).rejects.toThrow(AsignacionTerritorialExistente);
        });

        it('@ACC-UC-013 @AC-06 Impedir la reactivación implícita', async () => {
            const asig = await ucAsignar.ejecutar(
                { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                contextoAdmin,
            );
            await ucInactivar.ejecutar(
                { empresaId: EMPRESA_ID, asignacionId: asig.id, versionEsperada: 1 },
                contextoAdmin,
            );

            await expect(
                ucAsignar.ejecutar(
                    { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                    contextoAdmin,
                ),
            ).rejects.toThrow(TransicionAsignacionTerritorialInvalida);
        });

        it('@ACC-UC-013 @AC-07 Rechazar cuando Territorio no puede validar la Chacra', async () => {
            resolvedorChacra.falla = true;
            await expect(
                ucAsignar.ejecutar(
                    { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ValidacionTerritorialNoDisponible);
        });
    });

    describe('ACC-UC-014 — Inactivar una asignación territorial', () => {
        let asignacionId: string;

        beforeEach(async () => {
            const asig = await ucAsignar.ejecutar(
                { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                contextoAdmin,
            );
            asignacionId = asig.id;
        });

        it('@ACC-UC-014 @AC-01 Inactivar una asignación territorial activa', async () => {
            const inactiva = await ucInactivar.ejecutar(
                { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 1 },
                contextoAdmin,
            );
            expect(inactiva.estado).toBe(EstadoAsignacionTerritorial.INACTIVA);
            expect(inactiva.version).toBe(2);

            // Registro físico se conserva
            const guardada = await repoAsignaciones.buscarPorId(asignacionId, EMPRESA_ID);
            expect(guardada).not.toBeNull();
            expect(guardada?.estado).toBe(EstadoAsignacionTerritorial.INACTIVA);
        });

        it('@ACC-UC-014 @AC-02 Denegar la inactivación a un actor sin permiso', async () => {
            await expect(
                ucInactivar.ejecutar(
                    { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 1 },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(AccesoDenegado);
        });

        it('@ACC-UC-014 @AC-03 Rechazar una transición de estado inválida', async () => {
            await ucInactivar.ejecutar(
                { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 1 },
                contextoAdmin,
            );

            await expect(
                ucInactivar.ejecutar(
                    { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 2 },
                    contextoAdmin,
                ),
            ).rejects.toThrow(TransicionAsignacionTerritorialInvalida);
        });

        it('@ACC-UC-014 @AC-04 Impedir el borrado físico de una asignación', async () => {
            const asig = await repoAsignaciones.buscarPorId(asignacionId, EMPRESA_ID);
            expect(asig).not.toBeNull();
            expect(() => asig!.eliminar()).toThrow(EliminacionAsignacionTerritorialNoPermitida);
        });
    });

    describe('ACC-UC-015 — Reactivar una asignación territorial', () => {
        let asignacionId: string;

        beforeEach(async () => {
            const asig = await ucAsignar.ejecutar(
                { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                contextoAdmin,
            );
            asignacionId = asig.id;
            await ucInactivar.ejecutar(
                { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 1 },
                contextoAdmin,
            );
        });

        it('@ACC-UC-015 @AC-01 Reactivar explícitamente una asignación territorial', async () => {
            const reactivada = await ucReactivar.ejecutar(
                { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 2 },
                contextoAdmin,
            );
            expect(reactivada.id).toBe(asignacionId);
            expect(reactivada.estado).toBe(EstadoAsignacionTerritorial.ACTIVA);
            expect(reactivada.version).toBe(3);
        });

        it('@ACC-UC-015 @AC-02 Denegar la reactivación a un actor sin permiso', async () => {
            await expect(
                ucReactivar.ejecutar(
                    { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 2 },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(AccesoDenegado);
        });

        it('@ACC-UC-015 @AC-03 Rechazar la reactivación para una Cuenta no disponible', async () => {
            const cuenta = repoCuentas.cuentas.get(CUENTA_CAPATAZ_ID)!;
            cuenta.suspender();

            await expect(
                ucReactivar.ejecutar(
                    { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 2 },
                    contextoAdmin,
                ),
            ).rejects.toThrow(CuentaCapatazNoDisponible);
        });

        it('@ACC-UC-015 @AC-04 Rechazar la reactivación para una Chacra no disponible', async () => {
            resolvedorChacra.chacras.set(CHACRA_1_ID, {
                id: CHACRA_1_ID,
                empresaId: EMPRESA_ID,
                estado: 'INACTIVA',
            });

            await expect(
                ucReactivar.ejecutar(
                    { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 2 },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ChacraNoDisponible);
        });

        it('@ACC-UC-015 @AC-05 Exigir una asignación existente', async () => {
            await expect(
                ucReactivar.ejecutar(
                    { empresaId: EMPRESA_ID, asignacionId: '01933b45-1234-7000-8000-000000000099', versionEsperada: 1 },
                    contextoAdmin,
                ),
            ).rejects.toThrow(AsignacionTerritorialNoEncontrada);
        });

        it('@ACC-UC-015 @AC-06 Rechazar la reactivación de una asignación ya activa', async () => {
            await ucReactivar.ejecutar(
                { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 2 },
                contextoAdmin,
            );

            await expect(
                ucReactivar.ejecutar(
                    { empresaId: EMPRESA_ID, asignacionId, versionEsperada: 3 },
                    contextoAdmin,
                ),
            ).rejects.toThrow(TransicionAsignacionTerritorialInvalida);
        });
    });

    describe('ACC-UC-016 — Consultar asignaciones territoriales', () => {
        let asigActivaId: string;
        let asigInactivaId: string;
        let asigOtroCapatazId: string;

        beforeEach(async () => {
            const a1 = await ucAsignar.ejecutar(
                { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                contextoAdmin,
            );
            asigActivaId = a1.id;

            const a2 = await ucAsignar.ejecutar(
                { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_2_ID },
                contextoAdmin,
            );
            await ucInactivar.ejecutar(
                { empresaId: EMPRESA_ID, asignacionId: a2.id, versionEsperada: 1 },
                contextoAdmin,
            );
            asigInactivaId = a2.id;

            const a3 = await ucAsignar.ejecutar(
                { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_OTRO_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                contextoAdmin,
            );
            asigOtroCapatazId = a3.id;
        });

        it('@ACC-UC-016 @AC-01 Administrador consulta todas las asignaciones de su Empresa', async () => {
            const res = await ucListar.ejecutar(
                { empresaId: EMPRESA_ID, filtros: { limite: 25, desplazamiento: 0 } },
                contextoAdmin,
            );
            expect(res.datos.length).toBe(3);
            const estados = res.datos.map((d) => d.estado);
            expect(estados).toContain(EstadoAsignacionTerritorial.ACTIVA);
            expect(estados).toContain(EstadoAsignacionTerritorial.INACTIVA);
        });

        it('@ACC-UC-016 @AC-02 Capataz consulta sus asignaciones vigentes', async () => {
            const res = await ucListar.ejecutar(
                { empresaId: EMPRESA_ID, filtros: { limite: 25, desplazamiento: 0 } },
                contextoCapataz,
            );
            expect(res.datos.length).toBe(1);
            expect(res.datos[0].id).toBe(asigActivaId);
            expect(res.datos[0].estado).toBe(EstadoAsignacionTerritorial.ACTIVA);
            expect(res.datos[0].cuentaEmpresaId).toBe(CUENTA_CAPATAZ_ID);
        });

        it('@ACC-UC-016 @AC-03 Denegar la consulta a un actor sin permiso', async () => {
            await expect(
                ucConsultar.ejecutar(
                    { empresaId: EMPRESA_ID, asignacionId: asigActivaId },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(AccesoDenegado);
        });

        it('@ACC-UC-016 @AC-04 Impedir que un Capataz consulte asignaciones ajenas', async () => {
            await expect(
                ucConsultar.ejecutar(
                    { empresaId: EMPRESA_ID, asignacionId: asigOtroCapatazId },
                    contextoCapataz,
                ),
            ).rejects.toThrow(AsignacionTerritorialFueraDeAlcance);
        });

        it('@ACC-UC-016 @AC-05 Impedir una consulta de otra Empresa', async () => {
            await expect(
                ucConsultar.ejecutar(
                    { empresaId: OTRA_EMPRESA_ID, asignacionId: asigActivaId },
                    contextoAdmin,
                ),
            ).rejects.toThrow(EmpresaFueraDeAlcance);
        });
    });

    describe('ACC-UC-017 — Resolver el alcance territorial vigente del Capataz', () => {
        beforeEach(async () => {
            await ucAsignar.ejecutar(
                { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_1_ID },
                contextoAdmin,
            );
            await ucAsignar.ejecutar(
                { empresaId: EMPRESA_ID, cuentaEmpresaId: CUENTA_CAPATAZ_ID, chacraId: CHACRA_2_ID },
                contextoAdmin,
            );
        });

        it('@ACC-UC-017 @AC-01 Resolver las Chacras asignadas al Capataz', async () => {
            const alcance = await ucResolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID);
            expect(alcance.chacras).toHaveLength(2);
            expect(alcance.chacras).toContain(CHACRA_1_ID);
            expect(alcance.chacras).toContain(CHACRA_2_ID);
        });

        it('@ACC-UC-017 @AC-02 Resolver una selección vacía', async () => {
            const alcance = await ucResolverAlcance.ejecutar(EMPRESA_ID, CUENTA_OTRO_CAPATAZ_ID);
            expect(alcance.chacras).toEqual([]);
        });

        it('@ACC-UC-017 @AC-03 Excluir una asignación inactiva', async () => {
            const asignacion2 = await repoAsignaciones.buscarPorCuentaYChacra(
                CUENTA_CAPATAZ_ID,
                CHACRA_2_ID,
                EMPRESA_ID,
            );
            await ucInactivar.ejecutar(
                { empresaId: EMPRESA_ID, asignacionId: asignacion2!.id, versionEsperada: 1 },
                contextoAdmin,
            );

            const alcance = await ucResolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID);
            expect(alcance.chacras).toEqual([CHACRA_1_ID]);
        });

        it('@ACC-UC-017 @AC-04 Mantener una Chacra posteriormente inactiva en el alcance', async () => {
            // TER inactiva la chacra
            resolvedorChacra.chacras.set(CHACRA_1_ID, {
                id: CHACRA_1_ID,
                empresaId: EMPRESA_ID,
                estado: 'INACTIVA',
            });

            // Sigue en el alcance vigente porque la asignación territorial sigue ACTIVA (D-02, ACC-BR-027/028)
            const alcance = await ucResolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID);
            expect(alcance.chacras).toContain(CHACRA_1_ID);
        });

        it('@ACC-UC-017 @AC-05 Denegar alcance a una Cuenta no habilitada como Capataz', async () => {
            const cuenta = repoCuentas.cuentas.get(CUENTA_CAPATAZ_ID)!;
            cuenta.suspender();

            await expect(
                ucResolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID),
            ).rejects.toThrow(AccesoDenegado);
        });

        it('@ACC-UC-017 @AC-06 Rechazar un alcance territorial inconsistente', async () => {
            const mockConsultaCorrupta: ConsultaAsignacionesTerritoriales = {
                consultarPorId: jest.fn(),
                listar: jest.fn(),
                resolverChacrasActivas: jest.fn().mockResolvedValueOnce(null as any),
            };
            const ucInvalido = new ResolverAlcanceTerritorialVigente(repoCuentas, mockConsultaCorrupta);

            await expect(
                ucInvalido.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID),
            ).rejects.toThrow();
        });
    });
});
