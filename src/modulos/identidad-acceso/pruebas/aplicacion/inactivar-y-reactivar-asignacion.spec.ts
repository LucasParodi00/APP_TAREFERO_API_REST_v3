import { InactivarAsignacionTerritorial } from '../../aplicacion/comandos/inactivar-asignacion-territorial.caso-de-uso';
import { ReactivarAsignacionTerritorial } from '../../aplicacion/comandos/reactivar-asignacion-territorial.caso-de-uso';
import { RepositorioAsignacionesTerritoriales } from '../../dominio/repositorios/repositorio-asignaciones-territoriales';
import { RepositorioCuentasEmpresa } from '../../dominio/repositorios/repositorio-cuentas-empresa';
import { ResolvedorChacra } from '../../aplicacion/puertos/resolvedor-chacra.puerto';
import { ContextoSolicitud } from '../../aplicacion/puertos/contexto-solicitud';
import { CuentaEmpresa } from '../../dominio/entidades/cuenta-empresa.entidad';
import { CorreoAcceso } from '../../dominio/objetos-valor/correo-acceso.vo';
import { RolCodigo } from '../../dominio/enumeraciones/rol-codigo.enum';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { AsignacionTerritorialCapataz } from '../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { AccesoDenegado, ConflictoVersionOptimista } from '../../aplicacion/errores/errores-aplicacion';
import {
    EmpresaFueraDeAlcance,
    CuentaCapatazNoDisponible,
    ChacraNoDisponible,
    AsignacionTerritorialNoEncontrada,
    TransicionAsignacionTerritorialInvalida,
    EliminacionAsignacionTerritorialNoPermitida,
    ValidacionTerritorialNoDisponible,
} from '../../dominio/errores/errores-identidad-acceso';

describe('T04 — Inactivar y Reactivar Asignación Territorial (ACC-UC-014, ACC-UC-015)', () => {
    const EMPRESA_ID = '01933b45-1234-7000-8000-000000000001';
    const OTRA_EMPRESA_ID = '01933b45-1234-7000-8000-000000000099';
    const CUENTA_ID = '01933b45-1234-7000-8000-000000000002';
    const CHACRA_ID = '01933b45-1234-7000-8000-000000000003';
    const ASIGNACION_ID = '01933b45-1234-7000-8000-000000000004';

    let repoAsignaciones: jest.Mocked<RepositorioAsignacionesTerritoriales>;
    let repoCuentas: jest.Mocked<RepositorioCuentasEmpresa>;
    let resolvedorChacra: jest.Mocked<ResolvedorChacra>;
    let inactivarCasoDeUso: InactivarAsignacionTerritorial;
    let reactivarCasoDeUso: ReactivarAsignacionTerritorial;

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'admin-01',
        empresaId: EMPRESA_ID,
        roles: ['ADMINISTRADOR'],
        permisos: ['ACC-UC-014', 'ACC-UC-015'],
    };

    const crearCuentaCapataz = (activa = true, roles: RolCodigo[] = [RolCodigo.CAPATAZ]) => {
        const requiereEmpleado = roles.includes(RolCodigo.CAPATAZ) || roles.includes(RolCodigo.EMPLEADO);
        const cuenta = CuentaEmpresa.crear({
            id: CUENTA_ID,
            empresaId: EMPRESA_ID,
            empleadoId: requiereEmpleado ? '01933b45-1234-7000-8000-000000000010' : undefined,
            correoAcceso: CorreoAcceso.crear('capataz@empresa.com'),
            credencialHash: 'hash-seguro',
            accesoWeb: false,
            accesoMovil: true,
            roles,
        });
        if (!activa) {
            cuenta.suspender();
        }
        return cuenta;
    };

    const crearAsignacion = (estado: EstadoAsignacionTerritorial, version = 1) => {
        return AsignacionTerritorialCapataz.reconstituir({
            id: ASIGNACION_ID,
            empresaId: EMPRESA_ID,
            cuentaEmpresaId: CUENTA_ID,
            chacraId: CHACRA_ID,
            estado,
            version,
            creadoEn: new Date('2026-01-01T00:00:00.000Z'),
            actualizadoEn: new Date('2026-01-01T00:00:00.000Z'),
        });
    };

    beforeEach(() => {
        repoAsignaciones = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(crearAsignacion(EstadoAsignacionTerritorial.ACTIVA)),
            buscarPorCuentaYChacra: jest.fn().mockResolvedValue(null),
        };
        repoCuentas = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(crearCuentaCapataz()),
            buscarPorCorreo: jest.fn().mockResolvedValue(null),
            buscarPorEmpleadoId: jest.fn().mockResolvedValue(null),
            contarActivasPorEmpresa: jest.fn().mockResolvedValue(1),
        };
        resolvedorChacra = {
            resolverPorId: jest.fn().mockResolvedValue({
                id: CHACRA_ID,
                empresaId: EMPRESA_ID,
                estado: 'ACTIVA',
            }),
        };
        inactivarCasoDeUso = new InactivarAsignacionTerritorial(repoAsignaciones);
        reactivarCasoDeUso = new ReactivarAsignacionTerritorial(repoAsignaciones, repoCuentas, resolvedorChacra);
    });

    describe('ACC-UC-014 — Inactivar asignación territorial', () => {
        it('@ACC-UC-014 @AC-01: debe inactivar una asignación activa e incrementar versión', async () => {
            const resultado = await inactivarCasoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    asignacionId: ASIGNACION_ID,
                    versionEsperada: 1,
                },
                contextoAdmin,
            );

            expect(resultado.id).toBe(ASIGNACION_ID);
            expect(resultado.estado).toBe(EstadoAsignacionTerritorial.INACTIVA);
            expect(resultado.version).toBe(2);
            expect(repoAsignaciones.guardar).toHaveBeenCalledTimes(1);
        });

        it('@ACC-UC-014 @AC-02: debe denegar a un actor sin permiso ACC-UC-014', async () => {
            const contextoSinPermiso: ContextoSolicitud = {
                ...contextoAdmin,
                permisos: ['ACC-UC-015'],
            };

            await expect(
                inactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 1,
                    },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(AccesoDenegado);
        });

        it('debe rechazar si la empresa no coincide con el contexto (ACC-BR-002)', async () => {
            await expect(
                inactivarCasoDeUso.ejecutar(
                    {
                        empresaId: OTRA_EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 1,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(EmpresaFueraDeAlcance);
        });

        it('debe rechazar si la asignación no existe en la Empresa', async () => {
            repoAsignaciones.buscarPorId.mockResolvedValue(null);

            await expect(
                inactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: 'inexistente',
                        versionEsperada: 1,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(AsignacionTerritorialNoEncontrada);
        });

        it('debe rechazar si la versión esperada (If-Match) no coincide', async () => {
            await expect(
                inactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 99,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ConflictoVersionOptimista);
        });

        it('@ACC-UC-014 @AC-03: debe rechazar si la asignación ya está INACTIVA', async () => {
            repoAsignaciones.buscarPorId.mockResolvedValue(crearAsignacion(EstadoAsignacionTerritorial.INACTIVA, 2));

            await expect(
                inactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 2,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(TransicionAsignacionTerritorialInvalida);
        });

        it('@ACC-UC-014 @AC-04: debe impedir el borrado físico de la entidad', () => {
            const asignacion = crearAsignacion(EstadoAsignacionTerritorial.ACTIVA);
            expect(() => asignacion.eliminar()).toThrow(EliminacionAsignacionTerritorialNoPermitida);
        });
    });

    describe('ACC-UC-015 — Reactivar asignación territorial', () => {
        beforeEach(() => {
            repoAsignaciones.buscarPorId.mockResolvedValue(crearAsignacion(EstadoAsignacionTerritorial.INACTIVA, 2));
        });

        it('@ACC-UC-015 @AC-01: debe reactivar una asignación inactiva revalidando Cuenta y Chacra', async () => {
            const resultado = await reactivarCasoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    asignacionId: ASIGNACION_ID,
                    versionEsperada: 2,
                },
                contextoAdmin,
            );

            expect(resultado.id).toBe(ASIGNACION_ID);
            expect(resultado.estado).toBe(EstadoAsignacionTerritorial.ACTIVA);
            expect(resultado.version).toBe(3);
            expect(repoCuentas.buscarPorId).toHaveBeenCalledWith(CUENTA_ID, EMPRESA_ID);
            expect(resolvedorChacra.resolverPorId).toHaveBeenCalledWith(CHACRA_ID);
            expect(repoAsignaciones.guardar).toHaveBeenCalledTimes(1);
        });

        it('@ACC-UC-015 @AC-02: debe denegar a un actor sin permiso ACC-UC-015', async () => {
            const contextoSinPermiso: ContextoSolicitud = {
                ...contextoAdmin,
                permisos: ['ACC-UC-014'],
            };

            await expect(
                reactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 2,
                    },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(AccesoDenegado);
        });

        it('@ACC-UC-015 @AC-03: debe rechazar si la Cuenta está SUSPENDIDA al reactivar', async () => {
            repoCuentas.buscarPorId.mockResolvedValue(crearCuentaCapataz(false));

            await expect(
                reactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 2,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(CuentaCapatazNoDisponible);
        });

        it('@ACC-UC-015 @AC-03: debe rechazar si la Cuenta perdió el rol Capataz', async () => {
            repoCuentas.buscarPorId.mockResolvedValue(crearCuentaCapataz(true, [RolCodigo.ADMINISTRADOR]));

            await expect(
                reactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 2,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(CuentaCapatazNoDisponible);
        });

        it('@ACC-UC-015 @AC-04: debe rechazar si la Chacra está INACTIVA en TER al reactivar', async () => {
            resolvedorChacra.resolverPorId.mockResolvedValue({
                id: CHACRA_ID,
                empresaId: EMPRESA_ID,
                estado: 'INACTIVA',
            });

            await expect(
                reactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 2,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ChacraNoDisponible);
        });

        it('@ACC-UC-015 @AC-04: debe rechazar si la Chacra pertenece a otra Empresa', async () => {
            resolvedorChacra.resolverPorId.mockResolvedValue({
                id: CHACRA_ID,
                empresaId: OTRA_EMPRESA_ID,
                estado: 'ACTIVA',
            });

            await expect(
                reactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 2,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ChacraNoDisponible);
        });

        it('@ACC-UC-015 @AC-05: debe rechazar si no existe la asignación territorial', async () => {
            repoAsignaciones.buscarPorId.mockResolvedValue(null);

            await expect(
                reactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: 'no-existe',
                        versionEsperada: 2,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(AsignacionTerritorialNoEncontrada);
        });

        it('@ACC-UC-015 @AC-06: debe rechazar si la asignación ya está ACTIVA', async () => {
            repoAsignaciones.buscarPorId.mockResolvedValue(crearAsignacion(EstadoAsignacionTerritorial.ACTIVA, 1));

            await expect(
                reactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 1,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(TransicionAsignacionTerritorialInvalida);
        });

        it('debe rechazar con ValidacionTerritorialNoDisponible si TER falla al reactivar', async () => {
            resolvedorChacra.resolverPorId.mockRejectedValue(new Error('Falla TER'));

            await expect(
                reactivarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 2,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ValidacionTerritorialNoDisponible);
        });
    });
});
