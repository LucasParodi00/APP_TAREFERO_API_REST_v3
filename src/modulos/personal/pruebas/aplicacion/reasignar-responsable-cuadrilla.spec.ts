/* eslint-disable @typescript-eslint/unbound-method */
import { IdentificadorUuid, FechaCivil, FechaHoraUtc } from '../../../../comun/dominio';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { TipoDocumento } from '../../dominio/enumeraciones';
import {
    CodigoCuadrilla,
    NombreCuadrilla,
    DocumentoIdentidad,
    NombrePersona,
    ApellidoPersona,
    TelefonoContacto,
    MotivoFinPeriodo,
} from '../../dominio/objetos-valor';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import { Cuadrilla } from '../../dominio/agregados/cuadrilla';
import { Empleado } from '../../dominio/agregados/empleado';
import { ReasignarResponsableCuadrillaCasoDeUso } from '../../aplicacion/comandos/reasignar-responsable-cuadrilla.caso-de-uso';
import {
    ErrorAccesoDenegado,
    ErrorCapatazNoResponsable,
    ErrorEmpleadoNoEncontrado,
    ErrorTransicionCuadrillaInvalida,
} from '../../dominio/errores';

describe('T08 — Aplicación: Reasignar Responsable de Cuadrilla (PER-UC-006, PER-BR-011, PER-BR-012)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const creadorId = '018f2d5c-9c76-7889-b88d-71b34fa365bb';
    const nuevoCapatazId = '018f2d5c-9c76-7889-b88d-71b34fa365bc';
    const empleadoInactivoId = '018f2d5c-9c76-7889-b88d-71b34fa365bd';
    const adminUsuarioId = '018f2d5c-9c76-7889-b88d-71b34fa365fe';
    const cuadrillaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';

    let repoCuadrillas: jest.Mocked<RepositorioCuadrillas>;
    let repoEmpleados: jest.Mocked<RepositorioEmpleados>;
    let cuadrilla: Cuadrilla;
    let nuevoCapataz: Empleado;
    let empleadoInactivo: Empleado;
    let reasignarResponsable: ReasignarResponsableCuadrillaCasoDeUso;

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: adminUsuarioId,
        empleadoId: adminUsuarioId,
        empresaId,
        roles: ['ADMIN'],
        permisos: ['PER-UC-006'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-capataz',
        actorId: creadorId,
        empleadoId: creadorId,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-005'],
    };

    beforeEach(() => {
        cuadrilla = Cuadrilla.crearNueva({
            id: new IdentificadorUuid(cuadrillaId),
            empresaId: new IdentificadorUuid(empresaId),
            codigo: CodigoCuadrilla.crear('A01'),
            nombre: NombreCuadrilla.crear('Cuadrilla Los Pinos'),
            creadorEmpleadoId: new IdentificadorUuid(creadorId),
            ahora: new FechaHoraUtc('2025-01-01T08:00:00Z'),
        });

        nuevoCapataz = Empleado.crearNuevo({
            id: new IdentificadorUuid(nuevoCapatazId),
            empresaId: new IdentificadorUuid(empresaId),
            documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
            nombre: NombrePersona.crear('Carlos'),
            apellido: ApellidoPersona.crear('Capataz'),
            telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
            fechaInicioLaboral: new FechaCivil('2025-01-01'),
        });

        empleadoInactivo = Empleado.crearNuevo({
            id: new IdentificadorUuid(empleadoInactivoId),
            empresaId: new IdentificadorUuid(empresaId),
            documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30999888'),
            nombre: NombrePersona.crear('Inactivo'),
            apellido: ApellidoPersona.crear('Pérez'),
            telefonoContacto: TelefonoContacto.crear('+54 376 4998877'),
            fechaInicioLaboral: new FechaCivil('2025-01-01'),
        });
        empleadoInactivo.inactivar(new FechaCivil('2025-01-10'), MotivoFinPeriodo.crear('Baja voluntaria'));

        repoCuadrillas = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(cuadrilla),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            obtenerUltimoOrdinal: jest.fn().mockResolvedValue(1),
        };

        repoEmpleados = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockImplementation((_empresa: IdentificadorUuid, id: IdentificadorUuid) => {
                if (id.valor === nuevoCapatazId) return Promise.resolve(nuevoCapataz);
                if (id.valor === empleadoInactivoId) return Promise.resolve(empleadoInactivo);
                return Promise.resolve(null);
            }),
            buscarPorDocumento: jest.fn().mockResolvedValue(null),
            contarActivos: jest.fn().mockResolvedValue(2),
        };

        reasignarResponsable = new ReasignarResponsableCuadrillaCasoDeUso(repoCuadrillas, repoEmpleados);
    });

    it('debe permitir a un ADMIN reasignar el responsable capataz de la cuadrilla (PER-UC-006)', async () => {
        const resultado = await reasignarResponsable.ejecutar(
            {
                cuadrillaId,
                nuevoCapatazEmpleadoId: nuevoCapatazId,
                motivo: 'Rotación operativa',
            },
            contextoAdmin,
        );

        expect(resultado.capatazResponsableId).toBe(nuevoCapatazId);
        expect(cuadrilla.responsableVigente()?.capatazEmpleadoId.valor).toBe(nuevoCapatazId);
        expect(cuadrilla.creadorEmpleadoId.valor).toBe(creadorId); // Creador inmutable
        expect(repoCuadrillas.guardar).toHaveBeenCalled();
    });

    it('debe rechazar la reasignación si el actor no es ADMIN ni posee PER-UC-006', async () => {
        await expect(
            reasignarResponsable.ejecutar(
                {
                    cuadrillaId,
                    nuevoCapatazEmpleadoId: nuevoCapatazId,
                },
                contextoCapataz,
            ),
        ).rejects.toThrow(ErrorAccesoDenegado);
    });

    it('debe rechazar si el nuevo capataz no existe', async () => {
        await expect(
            reasignarResponsable.ejecutar(
                {
                    cuadrillaId,
                    nuevoCapatazEmpleadoId: '018f2d5c-9c76-7889-b88d-71b34fa36599',
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorEmpleadoNoEncontrado);
    });

    it('debe rechazar si el nuevo capataz no está ACTIVO (PER-BR-012)', async () => {
        await expect(
            reasignarResponsable.ejecutar(
                {
                    cuadrillaId,
                    nuevoCapatazEmpleadoId: empleadoInactivoId,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorCapatazNoResponsable);
    });

    it('debe rechazar si la cuadrilla está INACTIVA', async () => {
        cuadrilla.inactivar(new FechaHoraUtc('2025-01-02T00:00:00Z'));

        await expect(
            reasignarResponsable.ejecutar(
                {
                    cuadrillaId,
                    nuevoCapatazEmpleadoId: nuevoCapatazId,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorTransicionCuadrillaInvalida);
    });
});
