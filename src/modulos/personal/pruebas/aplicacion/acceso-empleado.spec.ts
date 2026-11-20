/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { TipoDocumento } from '../../dominio/enumeraciones';
import { Empleado } from '../../dominio/agregados/empleado';
import {
    DocumentoIdentidad,
    NombrePersona,
    ApellidoPersona,
    TelefonoContacto,
    MotivoFinPeriodo,
} from '../../dominio/objetos-valor';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { CoordinadorAccesoEmpleado } from '../../aplicacion/puertos';
import {
    HabilitarAccesoEmpleadoCasoDeUso,
    HabilitarAccesoEmpleadoComando,
} from '../../aplicacion/comandos/habilitar-acceso-empleado.caso-de-uso';
import { RevocarAccesoEmpleadoCasoDeUso } from '../../aplicacion/comandos/revocar-acceso-empleado.caso-de-uso';
import { ErrorAccesoDenegado, ErrorEmpleadoNoEncontrado, ErrorAccesoEmpleadoInvalido } from '../../dominio/errores';

describe('T07 — Aplicación: Habilitación y Revocación explícita de acceso (PER-UC-002)', () => {
    const empresaIdStr = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empresaUuid = new IdentificadorUuid(empresaIdStr);
    const empleadoIdStr = randomUUID();
    const empleadoUuid = new IdentificadorUuid(empleadoIdStr);

    let contextoValido: ContextoSolicitud;
    let repositorioMock: jest.Mocked<RepositorioEmpleados>;
    let coordinadorAccesoMock: jest.Mocked<CoordinadorAccesoEmpleado>;

    beforeEach(() => {
        contextoValido = {
            solicitudId: 'sol-1',
            actorId: '018f2d5c-9c76-7889-b88d-71b34fa365bb',
            empresaId: empresaIdStr,
            roles: ['ADMIN'],
            permisos: ['PER-UC-002'],
        };

        repositorioMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
            buscarPorDocumento: jest.fn().mockResolvedValue(null),
            contarActivos: jest.fn().mockResolvedValue(0),
        };

        coordinadorAccesoMock = {
            habilitarAcceso: jest.fn().mockResolvedValue({
                cuentaId: '018f2d5c-9c76-7889-b88d-cuenta000001',
                usuarioId: '018f2d5c-9c76-7889-b88d-usuario00001',
                rol: 'CAPATAZ',
                estado: 'ACTIVA',
            }),
            suspenderYRevocarAcceso: jest.fn().mockResolvedValue(undefined),
            revocarAcceso: jest.fn().mockResolvedValue(undefined),
        };
    });

    describe('HabilitarAccesoEmpleadoCasoDeUso', () => {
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

        const comando: HabilitarAccesoEmpleadoComando = {
            id: empleadoIdStr,
            rol: 'CAPATAZ',
            correo: 'juan.perez@empresa.com',
        };

        it('debe habilitar acceso a un Empleado ACTIVO delegando a ACC (PER-BR-007)', async () => {
            repositorioMock.buscarPorId.mockResolvedValue(empleadoActivo);

            const casoDeUso = new HabilitarAccesoEmpleadoCasoDeUso(repositorioMock, coordinadorAccesoMock);

            const resultado = await casoDeUso.ejecutar(comando, contextoValido);

            expect(resultado).toBeDefined();
            expect(resultado.cuentaId).toBe('018f2d5c-9c76-7889-b88d-cuenta000001');
            expect(resultado.rol).toBe('CAPATAZ');
            expect(coordinadorAccesoMock.habilitarAcceso).toHaveBeenCalledWith({
                empresaId: empresaIdStr,
                empleadoId: empleadoIdStr,
                rol: 'CAPATAZ',
                correo: 'juan.perez@empresa.com',
            });
        });

        it('debe rechazar habilitación de acceso si el Empleado se encuentra INACTIVO (PER-BR-007)', async () => {
            empleadoActivo.inactivar(new FechaCivil('2026-06-30'), MotivoFinPeriodo.crear('Fin'));
            repositorioMock.buscarPorId.mockResolvedValue(empleadoActivo);

            const casoDeUso = new HabilitarAccesoEmpleadoCasoDeUso(repositorioMock, coordinadorAccesoMock);

            await expect(casoDeUso.ejecutar(comando, contextoValido)).rejects.toThrow(ErrorAccesoEmpleadoInvalido);
        });

        it('debe denegar acceso si el contexto no tiene permiso PER-UC-002', async () => {
            const contextoSinPermiso: ContextoSolicitud = {
                solicitudId: 'sol-2',
                actorId: '018f2d5c-9c76-7889-b88d-71b34fa365bb',
                empresaId: empresaIdStr,
                roles: ['CAPATAZ'],
                permisos: ['PER-UC-004'],
            };

            const casoDeUso = new HabilitarAccesoEmpleadoCasoDeUso(repositorioMock, coordinadorAccesoMock);

            await expect(casoDeUso.ejecutar(comando, contextoSinPermiso)).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe lanzar ErrorEmpleadoNoEncontrado si el Empleado no existe', async () => {
            repositorioMock.buscarPorId.mockResolvedValue(null);

            const casoDeUso = new HabilitarAccesoEmpleadoCasoDeUso(repositorioMock, coordinadorAccesoMock);

            await expect(casoDeUso.ejecutar(comando, contextoValido)).rejects.toThrow(ErrorEmpleadoNoEncontrado);
        });
    });

    describe('RevocarAccesoEmpleadoCasoDeUso', () => {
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

        it('debe revocar acceso de un Empleado delegando a ACC (PER-BR-008)', async () => {
            repositorioMock.buscarPorId.mockResolvedValue(empleadoActivo);

            const casoDeUso = new RevocarAccesoEmpleadoCasoDeUso(repositorioMock, coordinadorAccesoMock);

            await casoDeUso.ejecutar(empleadoIdStr, contextoValido);

            expect(coordinadorAccesoMock.revocarAcceso).toHaveBeenCalledWith({
                empresaId: empresaIdStr,
                empleadoId: empleadoIdStr,
            });
        });
    });
});
