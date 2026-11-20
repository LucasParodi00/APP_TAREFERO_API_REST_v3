/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import { ContextoSolicitud, UnidadTransaccional } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { TipoDocumento, EstadoEmpleado } from '../../dominio/enumeraciones';
import { Empleado } from '../../dominio/agregados/empleado';
import {
    DocumentoIdentidad,
    NombrePersona,
    ApellidoPersona,
    TelefonoContacto,
    MotivoFinPeriodo,
} from '../../dominio/objetos-valor';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { VerificadorCupoEmpleados, CoordinadorAccesoEmpleado } from '../../aplicacion/puertos';
import { InactivarEmpleadoCasoDeUso, InactivarEmpleadoComando } from '../../aplicacion/comandos/inactivar-empleado.caso-de-uso';
import { ReactivarEmpleadoCasoDeUso, ReactivarEmpleadoComando } from '../../aplicacion/comandos/reactivar-empleado.caso-de-uso';
import {
    ErrorAccesoDenegado,
    ErrorTransicionEmpleadoInvalida,
    ErrorSuspensionAccesoFallida,
    ErrorLimiteEmpleadosAlcanzado,
} from '../../dominio/errores';

describe('T06 — Aplicación: Inactivación y Reactivación coordinadas con ACC (PER-UC-001 / PER-UC-002 / D-03)', () => {
    const empresaIdStr = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empresaUuid = new IdentificadorUuid(empresaIdStr);
    const empleadoIdStr = randomUUID();
    const empleadoUuid = new IdentificadorUuid(empleadoIdStr);

    let contextoValido: ContextoSolicitud;
    let repositorioMock: jest.Mocked<RepositorioEmpleados>;
    let verificadorCupoMock: jest.Mocked<VerificadorCupoEmpleados>;
    let coordinadorAccesoMock: jest.Mocked<CoordinadorAccesoEmpleado>;
    let unidadTransaccionalMock: UnidadTransaccional;

    beforeEach(() => {
        contextoValido = {
            solicitudId: 'sol-ciclo-1',
            actorId: '018f2d5c-9c76-7889-b88d-71b34fa365bb',
            empresaId: empresaIdStr,
            roles: ['ADMIN'],
            permisos: ['PER-UC-001'],
        };

        repositorioMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
            buscarPorDocumento: jest.fn().mockResolvedValue(null),
            contarActivos: jest.fn().mockResolvedValue(0),
        };

        verificadorCupoMock = {
            verificarCupoDisponible: jest.fn().mockResolvedValue(true),
        };

        coordinadorAccesoMock = {
            habilitarAcceso: jest.fn().mockResolvedValue({
                cuentaId: randomUUID(),
                usuarioId: randomUUID(),
                rol: 'CAPATAZ',
                estado: 'ACTIVA',
            }),
            suspenderYRevocarAcceso: jest.fn().mockResolvedValue(undefined),
            revocarAcceso: jest.fn().mockResolvedValue(undefined),
        };

        unidadTransaccionalMock = {
            ejecutar: jest.fn().mockImplementation(async <T>(op: () => Promise<T>): Promise<T> => {
                return op();
            }),
        };
    });

    describe('InactivarEmpleadoCasoDeUso', () => {
        let empleadoActivo: Empleado;

        beforeEach(() => {
            empleadoActivo = Empleado.crearNuevo({
                id: empleadoUuid,
                empresaId: empresaUuid,
                documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
                nombre: NombrePersona.crear('Juan'),
                apellido: ApellidoPersona.crear('Pérez'),
                telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
                fechaInicioLaboral: new FechaCivil('2026-01-01'),
            });
        });

        it('debe inactivar el Empleado y solicitar suspensión de acceso a ACC en una transacción', async () => {
            repositorioMock.buscarPorId.mockResolvedValue(empleadoActivo);

            const casoDeUso = new InactivarEmpleadoCasoDeUso(repositorioMock, coordinadorAccesoMock, unidadTransaccionalMock);

            const comando: InactivarEmpleadoComando = {
                id: empleadoIdStr,
                fechaFin: '2026-06-30',
                motivoFin: 'Baja voluntaria',
            };

            const resultado = await casoDeUso.ejecutar(comando, contextoValido);

            expect(resultado.estado).toBe(EstadoEmpleado.INACTIVO);
            expect(unidadTransaccionalMock.ejecutar).toHaveBeenCalled();
            expect(coordinadorAccesoMock.suspenderYRevocarAcceso).toHaveBeenCalledWith({
                empresaId: empresaIdStr,
                empleadoId: empleadoIdStr,
                motivo: 'Baja voluntaria',
            });
            expect(repositorioMock.guardar).toHaveBeenCalled();
        });

        it('debe rechazar con ErrorSuspensionAccesoFallida y propagar falla si ACC rechaza (PER-BR-008)', async () => {
            repositorioMock.buscarPorId.mockResolvedValue(empleadoActivo);
            coordinadorAccesoMock.suspenderYRevocarAcceso.mockRejectedValue(new Error('ACC_ERROR_CONEXION'));

            const casoDeUso = new InactivarEmpleadoCasoDeUso(repositorioMock, coordinadorAccesoMock, unidadTransaccionalMock);

            const comando: InactivarEmpleadoComando = {
                id: empleadoIdStr,
                fechaFin: '2026-06-30',
                motivoFin: 'Baja voluntaria',
            };

            await expect(casoDeUso.ejecutar(comando, contextoValido)).rejects.toThrow(ErrorSuspensionAccesoFallida);
        });

        it('debe denegar si el contexto no tiene permiso PER-UC-001', async () => {
            const contextoCapataz: ContextoSolicitud = {
                solicitudId: 'sol-ciclo-2',
                actorId: '018f2d5c-9c76-7889-b88d-71b34fa365bb',
                empresaId: empresaIdStr,
                roles: ['CAPATAZ'],
                permisos: ['PER-UC-004'],
            };

            const casoDeUso = new InactivarEmpleadoCasoDeUso(repositorioMock, coordinadorAccesoMock, unidadTransaccionalMock);

            await expect(
                casoDeUso.ejecutar({ id: empleadoIdStr, fechaFin: '2026-06-30', motivoFin: 'Baja' }, contextoCapataz),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });

    describe('ReactivarEmpleadoCasoDeUso', () => {
        let empleadoInactivo: Empleado;

        beforeEach(() => {
            empleadoInactivo = Empleado.crearNuevo({
                id: empleadoUuid,
                empresaId: empresaUuid,
                documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
                nombre: NombrePersona.crear('Juan'),
                apellido: ApellidoPersona.crear('Pérez'),
                telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
                fechaInicioLaboral: new FechaCivil('2026-01-01'),
            });
            empleadoInactivo.inactivar(new FechaCivil('2026-06-30'), MotivoFinPeriodo.crear('Fin temporada'));
        });

        it('debe reactivar el Empleado validando cupo y SIN habilitar acceso en ACC (PER-BR-008)', async () => {
            repositorioMock.buscarPorId.mockResolvedValue(empleadoInactivo);

            const casoDeUso = new ReactivarEmpleadoCasoDeUso(repositorioMock, verificadorCupoMock);

            const comando: ReactivarEmpleadoComando = {
                id: empleadoIdStr,
                nuevaFechaInicio: '2026-08-01',
            };

            const resultado = await casoDeUso.ejecutar(comando, contextoValido);

            expect(resultado.estado).toBe(EstadoEmpleado.ACTIVO);
            expect(coordinadorAccesoMock.habilitarAcceso).not.toHaveBeenCalled();
            expect(repositorioMock.guardar).toHaveBeenCalled();
        });

        it('debe rechazar si no hay cupo de suscripción disponible (PER-BR-006)', async () => {
            repositorioMock.buscarPorId.mockResolvedValue(empleadoInactivo);
            verificadorCupoMock.verificarCupoDisponible.mockResolvedValue(false);

            const casoDeUso = new ReactivarEmpleadoCasoDeUso(repositorioMock, verificadorCupoMock);

            await expect(
                casoDeUso.ejecutar({ id: empleadoIdStr, nuevaFechaInicio: '2026-08-01' }, contextoValido),
            ).rejects.toThrow(ErrorLimiteEmpleadosAlcanzado);
        });

        it('debe rechazar si el Empleado ya se encuentra ACTIVO', async () => {
            const empleadoYaActivo = Empleado.crearNuevo({
                id: empleadoUuid,
                empresaId: empresaUuid,
                documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
                nombre: NombrePersona.crear('Juan'),
                apellido: ApellidoPersona.crear('Pérez'),
                telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
                fechaInicioLaboral: new FechaCivil('2026-01-01'),
            });

            repositorioMock.buscarPorId.mockResolvedValue(empleadoYaActivo);

            const casoDeUso = new ReactivarEmpleadoCasoDeUso(repositorioMock, verificadorCupoMock);

            await expect(
                casoDeUso.ejecutar({ id: empleadoIdStr, nuevaFechaInicio: '2026-08-01' }, contextoValido),
            ).rejects.toThrow(ErrorTransicionEmpleadoInvalida);
        });
    });
});
