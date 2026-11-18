import { ResolverAlcanceTerritorialVigente } from '../../aplicacion/consultas/resolver-alcance-territorial-vigente.caso-de-uso';
import { ConsultarAutorizacionVigente } from '../../aplicacion/consultas/consultar-autorizacion-vigente.caso-de-uso';
import { derivarPermisos } from '../../aplicacion/servicios/catalogo-permisos';
import { RepositorioCuentasEmpresa } from '../../dominio/repositorios/repositorio-cuentas-empresa';
import { RepositorioSesiones } from '../../dominio/repositorios/repositorio-sesiones';
import { ResolvedorEmpresa } from '../../aplicacion/puertos/resolvedor-empresa.puerto';
import { Reloj } from '../../aplicacion/puertos/reloj.puerto';
import { ConsultaAsignacionesTerritoriales } from '../../aplicacion/puertos/consulta-asignaciones-territoriales.puerto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { CuentaEmpresa } from '../../dominio/entidades/cuenta-empresa.entidad';
import { SesionEmpresa } from '../../dominio/entidades/sesion-empresa.entidad';
import { CorreoAcceso } from '../../dominio/objetos-valor/correo-acceso.vo';
import { RolCodigo } from '../../dominio/enumeraciones/rol-codigo.enum';
import { CanalAcceso } from '../../dominio/enumeraciones/canal-acceso.enum';
import { AccesoDenegado } from '../../aplicacion/errores/errores-aplicacion';
import { AlcanceTerritorialInvalido } from '../../dominio/errores/errores-identidad-acceso';

describe('T06 — Catálogo de Permisos y Alcance Territorial Vigente (ACC-UC-003, ACC-UC-017, ACC-BR-028)', () => {
    const EMPRESA_ID = '01933b45-1234-7000-8000-000000000001';
    const CUENTA_CAPATAZ_ID = '01933b45-1234-7000-8000-000000000002';
    const CHACRA_1_ID = 'chacra-uuid-001';
    const CHACRA_2_ID = 'chacra-uuid-002';

    let repoCuentas: jest.Mocked<RepositorioCuentasEmpresa>;
    let repoSesiones: jest.Mocked<RepositorioSesiones>;
    let resolvedorEmpresa: jest.Mocked<ResolvedorEmpresa>;
    let reloj: jest.Mocked<Reloj>;
    let consultaAsignaciones: jest.Mocked<ConsultaAsignacionesTerritoriales>;
    let resolverAlcance: ResolverAlcanceTerritorialVigente;
    let consultarAutorizacion: ConsultarAutorizacionVigente;

    const crearCuenta = (roles: RolCodigo[] = [RolCodigo.CAPATAZ], activa = true, id = CUENTA_CAPATAZ_ID) => {
        const requiereEmpleado = roles.includes(RolCodigo.CAPATAZ) || roles.includes(RolCodigo.EMPLEADO);
        const cuenta = CuentaEmpresa.crear({
            id,
            empresaId: EMPRESA_ID,
            empleadoId: requiereEmpleado ? 'empleado-01' : undefined,
            correoAcceso: CorreoAcceso.crear('usuario@empresa.com'),
            credencialHash: 'hash-seguro',
            accesoWeb: true,
            accesoMovil: true,
            roles,
        });
        if (!activa) {
            cuenta.suspender();
        }
        return cuenta;
    };

    beforeEach(() => {
        repoCuentas = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(crearCuenta()),
            buscarPorCorreo: jest.fn().mockResolvedValue(null),
            buscarPorEmpleadoId: jest.fn().mockResolvedValue(null),
            contarActivasPorEmpresa: jest.fn().mockResolvedValue(1),
        };
        repoSesiones = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(
                SesionEmpresa.crear({
                    id: 'ses-01',
                    cuentaEmpresaId: CUENTA_CAPATAZ_ID,
                    empresaId: EMPRESA_ID,
                    familiaId: 'fam-01',
                    canal: CanalAcceso.MOVIL,
                    creadaEn: new Date(Date.now() - 10000),
                    venceEn: new Date(Date.now() + 3600000),
                    hashTokenRenovacion: 'hash-renovacion',
                }),
            ),
            revocarFamilia: jest.fn().mockResolvedValue(undefined),
            revocarTodasDeCuenta: jest.fn().mockResolvedValue(undefined),
            buscarPorHashTokenRenovacion: jest.fn().mockResolvedValue(null),
            buscarPorFamiliaId: jest.fn().mockResolvedValue([]),
        };
        resolvedorEmpresa = {
            buscarPorId: jest.fn().mockResolvedValue({ id: EMPRESA_ID, nombre: 'Empresa Test', estado: 'ACTIVA' }),
            buscarPorAlias: jest.fn().mockResolvedValue(null),
        };
        reloj = { ahora: jest.fn().mockReturnValue(new Date()) };
        consultaAsignaciones = {
            consultarPorId: jest.fn().mockResolvedValue(null),
            listar: jest.fn().mockResolvedValue({
                datos: [],
                paginacion: { limite: 20, desplazamiento: 0, total: 0 },
            }),
            resolverChacrasActivas: jest.fn().mockResolvedValue([CHACRA_2_ID, CHACRA_1_ID]), // orden inverso
        };

        resolverAlcance = new ResolverAlcanceTerritorialVigente(repoCuentas, consultaAsignaciones);
        consultarAutorizacion = new ConsultarAutorizacionVigente(
            repoCuentas,
            repoSesiones,
            resolvedorEmpresa,
            reloj,
            resolverAlcance,
        );
    });

    describe('Catálogo de Permisos (ADR-0011, D-08)', () => {
        it('debe otorgar permisos territoriales administrativos a Administrador y SuperAdministrador', () => {
            const permisosAdmin = derivarPermisos([RolCodigo.ADMINISTRADOR]);
            expect(permisosAdmin).toContain('ACC-UC-013');
            expect(permisosAdmin).toContain('ACC-UC-014');
            expect(permisosAdmin).toContain('ACC-UC-015');
            expect(permisosAdmin).toContain('ACC-UC-016');

            const permisosSuperAdmin = derivarPermisos([RolCodigo.SUPER_ADMINISTRADOR]);
            expect(permisosSuperAdmin).toContain('ACC-UC-013');
            expect(permisosSuperAdmin).toContain('ACC-UC-014');
            expect(permisosSuperAdmin).toContain('ACC-UC-015');
            expect(permisosSuperAdmin).toContain('ACC-UC-016');
        });

        it('debe otorgar permisos territoriales acotados a Capataz', () => {
            const permisosCapataz = derivarPermisos([RolCodigo.CAPATAZ]);
            expect(permisosCapataz).toContain('ACC-UC-016');
            expect(permisosCapataz).toContain('ACC-UC-017');
            expect(permisosCapataz).not.toContain('ACC-UC-013');
            expect(permisosCapataz).not.toContain('ACC-UC-014');
            expect(permisosCapataz).not.toContain('ACC-UC-015');
        });

        it('no debe otorgar permisos territoriales a Empleado', () => {
            const permisosEmpleado = derivarPermisos([RolCodigo.EMPLEADO]);
            expect(permisosEmpleado).not.toContain('ACC-UC-013');
            expect(permisosEmpleado).not.toContain('ACC-UC-016');
            expect(permisosEmpleado).not.toContain('ACC-UC-017');
        });
    });

    describe('ResolverAlcanceTerritorialVigente (ACC-UC-017, ACC-BR-028)', () => {
        it('@ACC-UC-017 @AC-01: debe resolver Chacras activas asignadas en orden estable (D-02)', async () => {
            const resultado = await resolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID);

            // Debe devolver exactamente los identificadores ordenados
            expect(resultado.chacras).toEqual([CHACRA_1_ID, CHACRA_2_ID]);
        });

        it('@ACC-UC-017 @AC-02: debe resolver selección vacía cuando no hay asignaciones activas', async () => {
            consultaAsignaciones.resolverChacrasActivas.mockResolvedValue([]);

            const resultado = await resolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID);

            expect(resultado.chacras).toEqual([]);
        });

        it('@ACC-UC-017 @AC-03: excluye asignaciones inactivas (solo delega resolverChacrasActivas)', async () => {
            consultaAsignaciones.resolverChacrasActivas.mockResolvedValue([CHACRA_1_ID]);

            const resultado = await resolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID);

            expect(resultado.chacras).toEqual([CHACRA_1_ID]);
            expect(resultado.chacras).not.toContain(CHACRA_2_ID);
        });

        it('@ACC-UC-017 @AC-04: mantiene una Chacra posteriormente inactiva si la asignación está ACTIVA', async () => {
            // El resolvedor de alcance en ACC no consulta el estado actual en TER
            consultaAsignaciones.resolverChacrasActivas.mockResolvedValue([CHACRA_1_ID]);

            const resultado = await resolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID);

            expect(resultado.chacras).toContain(CHACRA_1_ID);
        });

        it('@ACC-UC-017 @AC-05: deniega alcance si la Cuenta está SUSPENDIDA', async () => {
            repoCuentas.buscarPorId.mockResolvedValue(crearCuenta([RolCodigo.CAPATAZ], false));

            await expect(resolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID)).rejects.toThrow(AccesoDenegado);
        });

        it('@ACC-UC-017 @AC-05: deniega alcance si la Cuenta no posee el rol Capataz', async () => {
            repoCuentas.buscarPorId.mockResolvedValue(crearCuenta([RolCodigo.ADMINISTRADOR], true));

            await expect(resolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID)).rejects.toThrow(AccesoDenegado);
        });

        it('@ACC-UC-017 @AC-06: rechaza con AlcanceTerritorialInvalido si el resultado no es un arreglo', async () => {
            consultaAsignaciones.resolverChacrasActivas.mockResolvedValue(null as any);

            await expect(resolverAlcance.ejecutar(EMPRESA_ID, CUENTA_CAPATAZ_ID)).rejects.toThrow(AlcanceTerritorialInvalido);
        });
    });

    describe('ConsultarAutorizacionVigente con integración de alcance (ACC-UC-003 / ACC-UC-017)', () => {
        it('debe incluir la proyección de alcance cuando el actor es Capataz', async () => {
            const contextoCapataz: ContextoSolicitud = {
                solicitudId: 'sol-01',
                actorId: CUENTA_CAPATAZ_ID,
                empresaId: EMPRESA_ID,
                sesionId: 'ses-01',
                roles: ['CAPATAZ'],
                permisos: ['ACC-UC-003'],
            };

            const respuesta = await consultarAutorizacion.ejecutar(contextoCapataz);

            expect(respuesta.actorId).toBe(CUENTA_CAPATAZ_ID);
            expect(respuesta.alcance).toBeDefined();
            expect(respuesta.alcance?.chacras).toEqual([CHACRA_1_ID, CHACRA_2_ID]);
        });

        it('no debe incluir alcance de selección cuando el actor es Administrador', async () => {
            repoCuentas.buscarPorId.mockResolvedValue(crearCuenta([RolCodigo.ADMINISTRADOR], true, 'admin-id'));

            const contextoAdmin: ContextoSolicitud = {
                solicitudId: 'sol-02',
                actorId: 'admin-id',
                empresaId: EMPRESA_ID,
                sesionId: 'ses-01',
                roles: ['ADMINISTRADOR'],
                permisos: ['ACC-UC-003'],
            };

            const respuesta = await consultarAutorizacion.ejecutar(contextoAdmin);

            expect(respuesta.alcance).toBeUndefined();
        });
    });
});
