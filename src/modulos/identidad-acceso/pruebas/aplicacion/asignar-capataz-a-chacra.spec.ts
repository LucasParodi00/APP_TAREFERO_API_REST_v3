import { AsignarCapatazAChacra } from '../../aplicacion/comandos/asignar-capataz-a-chacra.caso-de-uso';
import { RepositorioAsignacionesTerritoriales } from '../../dominio/repositorios/repositorio-asignaciones-territoriales';
import { RepositorioCuentasEmpresa } from '../../dominio/repositorios/repositorio-cuentas-empresa';
import { ResolvedorChacra } from '../../aplicacion/puertos/resolvedor-chacra.puerto';
import { ContextoSolicitud } from '../../aplicacion/puertos/contexto-solicitud';
import { CuentaEmpresa } from '../../dominio/entidades/cuenta-empresa.entidad';
import { CorreoAcceso } from '../../dominio/objetos-valor/correo-acceso.vo';
import { RolCodigo } from '../../dominio/enumeraciones/rol-codigo.enum';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { AsignacionTerritorialCapataz } from '../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { AccesoDenegado } from '../../aplicacion/errores/errores-aplicacion';
import {
    EmpresaFueraDeAlcance,
    CuentaCapatazNoDisponible,
    ChacraNoDisponible,
    AsignacionTerritorialExistente,
    TransicionAsignacionTerritorialInvalida,
    ValidacionTerritorialNoDisponible,
} from '../../dominio/errores/errores-identidad-acceso';

describe('T03 — Caso de uso AsignarCapatazAChacra (ACC-UC-013, ACC-BR-002, ACC-BR-023..026)', () => {
    const EMPRESA_ID = '01933b45-1234-7000-8000-000000000001';
    const OTRA_EMPRESA_ID = '01933b45-1234-7000-8000-000000000099';
    const CUENTA_ID = '01933b45-1234-7000-8000-000000000002';
    const CHACRA_ID = '01933b45-1234-7000-8000-000000000003';

    let repoAsignaciones: jest.Mocked<RepositorioAsignacionesTerritoriales>;
    let repoCuentas: jest.Mocked<RepositorioCuentasEmpresa>;
    let resolvedorChacra: jest.Mocked<ResolvedorChacra>;
    let casoDeUso: AsignarCapatazAChacra;

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'admin-01',
        empresaId: EMPRESA_ID,
        roles: ['ADMINISTRADOR'],
        permisos: ['ACC-UC-013'],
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

    beforeEach(() => {
        repoAsignaciones = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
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
        casoDeUso = new AsignarCapatazAChacra(repoAsignaciones, repoCuentas, resolvedorChacra);
    });

    it('@ACC-UC-013 @AC-01: debe asignar una Chacra activa a un Capataz activo', async () => {
        const resultado = await casoDeUso.ejecutar(
            {
                empresaId: EMPRESA_ID,
                cuentaEmpresaId: CUENTA_ID,
                chacraId: CHACRA_ID,
            },
            contextoAdmin,
        );

        expect(resultado.empresaId).toBe(EMPRESA_ID);
        expect(resultado.cuentaEmpresaId).toBe(CUENTA_ID);
        expect(resultado.chacraId).toBe(CHACRA_ID);
        expect(resultado.estado).toBe(EstadoAsignacionTerritorial.ACTIVA);
        expect(resultado.version).toBe(1);
        expect(repoAsignaciones.guardar).toHaveBeenCalledTimes(1);
    });

    it('@ACC-UC-013 @AC-02: debe denegar la asignación a un actor sin permiso', async () => {
        const contextoSinPermiso: ContextoSolicitud = {
            ...contextoAdmin,
            permisos: [],
        };

        await expect(
            casoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    chacraId: CHACRA_ID,
                },
                contextoSinPermiso,
            ),
        ).rejects.toThrow(AccesoDenegado);
        expect(repoAsignaciones.guardar).not.toHaveBeenCalled();
    });

    it('debe rechazar si la empresa no coincide con el contexto (ACC-BR-002)', async () => {
        await expect(
            casoDeUso.ejecutar(
                {
                    empresaId: OTRA_EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    chacraId: CHACRA_ID,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(EmpresaFueraDeAlcance);
    });

    it('@ACC-UC-013 @AC-03: debe rechazar si la Cuenta está suspendida', async () => {
        repoCuentas.buscarPorId.mockResolvedValue(crearCuentaCapataz(false));

        await expect(
            casoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    chacraId: CHACRA_ID,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(CuentaCapatazNoDisponible);
    });

    it('@ACC-UC-013 @AC-03: debe rechazar si la Cuenta no posee el rol Capataz', async () => {
        repoCuentas.buscarPorId.mockResolvedValue(crearCuentaCapataz(true, [RolCodigo.ADMINISTRADOR]));

        await expect(
            casoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    chacraId: CHACRA_ID,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(CuentaCapatazNoDisponible);
    });

    it('@ACC-UC-013 @AC-04: debe rechazar si la Chacra está INACTIVA en TER', async () => {
        resolvedorChacra.resolverPorId.mockResolvedValue({
            id: CHACRA_ID,
            empresaId: EMPRESA_ID,
            estado: 'INACTIVA',
        });

        await expect(
            casoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    chacraId: CHACRA_ID,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ChacraNoDisponible);
    });

    it('@ACC-UC-013 @AC-04: debe rechazar si la Chacra pertenece a otra Empresa', async () => {
        resolvedorChacra.resolverPorId.mockResolvedValue({
            id: CHACRA_ID,
            empresaId: OTRA_EMPRESA_ID,
            estado: 'ACTIVA',
        });

        await expect(
            casoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    chacraId: CHACRA_ID,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ChacraNoDisponible);
    });

    it('@ACC-UC-013 @AC-05: debe impedir otra asignación si ya existe una asignación ACTIVA', async () => {
        const existente = AsignacionTerritorialCapataz.crear({
            id: 'asignacion-existente',
            empresaId: EMPRESA_ID,
            cuentaEmpresaId: CUENTA_ID,
            chacraId: CHACRA_ID,
        });
        repoAsignaciones.buscarPorCuentaYChacra.mockResolvedValue(existente);

        await expect(
            casoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    chacraId: CHACRA_ID,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(AsignacionTerritorialExistente);
    });

    it('@ACC-UC-013 @AC-06: debe impedir la reactivación implícita si ya existe una asignación INACTIVA', async () => {
        const existente = AsignacionTerritorialCapataz.reconstituir({
            id: 'asignacion-existente',
            empresaId: EMPRESA_ID,
            cuentaEmpresaId: CUENTA_ID,
            chacraId: CHACRA_ID,
            estado: EstadoAsignacionTerritorial.INACTIVA,
            version: 2,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });
        repoAsignaciones.buscarPorCuentaYChacra.mockResolvedValue(existente);

        await expect(
            casoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    chacraId: CHACRA_ID,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(TransicionAsignacionTerritorialInvalida);
    });

    it('@ACC-UC-013 @AC-07: debe rechazar con ValidacionTerritorialNoDisponible si TER falla', async () => {
        resolvedorChacra.resolverPorId.mockRejectedValue(new Error('Fallo de conexión en TER'));

        await expect(
            casoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    cuentaEmpresaId: CUENTA_ID,
                    chacraId: CHACRA_ID,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ValidacionTerritorialNoDisponible);
    });

    it('debe admitir a SuperAdministrador con contexto de soporte vigente (ACC-BR-011)', async () => {
        const contextoSuperAdminConSoporte: ContextoSolicitud = {
            solicitudId: 'sol-02',
            actorId: 'super-admin-01',
            empresaId: EMPRESA_ID,
            roles: ['SUPER_ADMINISTRADOR'],
            permisos: ['ACC-UC-013'],
            soporte: {
                usuarioPlataformaId: 'super-admin-01',
                sesionId: 'ses-soporte',
                motivo: 'Asignación de chacra por mesa de ayuda',
                venceEn: new Date(Date.now() + 60000),
            },
        };

        const resultado = await casoDeUso.ejecutar(
            {
                empresaId: EMPRESA_ID,
                cuentaEmpresaId: CUENTA_ID,
                chacraId: CHACRA_ID,
            },
            contextoSuperAdminConSoporte,
        );

        expect(resultado.estado).toBe(EstadoAsignacionTerritorial.ACTIVA);
        expect(repoAsignaciones.guardar).toHaveBeenCalledTimes(1);
    });
});
