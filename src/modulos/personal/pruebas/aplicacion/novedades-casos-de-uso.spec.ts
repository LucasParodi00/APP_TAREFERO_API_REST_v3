/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { TipoDocumento, TipoIndisponibilidad } from '../../dominio/enumeraciones';
import { Empleado } from '../../dominio/agregados/empleado';
import { RestriccionOperativa } from '../../dominio/agregados/restriccion-operativa';
import { Indisponibilidad } from '../../dominio/agregados/indisponibilidad';
import {
    DocumentoIdentidad,
    NombrePersona,
    ApellidoPersona,
    TelefonoContacto,
    MensajeOperativo,
} from '../../dominio/objetos-valor';
import {
    RepositorioEmpleados,
    RepositorioRestriccionesOperativas,
    RepositorioIndisponibilidades,
} from '../../dominio/repositorios';
import { ValidadorArchivoPrivado, ConsultaNovedades } from '../../aplicacion/puertos';
import {
    RegistrarRestriccionCasoDeUso,
    ModificarRestriccionCasoDeUso,
    AnularRestriccionCasoDeUso,
    RegistrarIndisponibilidadCasoDeUso,
    ModificarIndisponibilidadCasoDeUso,
    AnularIndisponibilidadCasoDeUso,
} from '../../aplicacion/comandos/administrar-novedades.caso-de-uso';
import { ConsultarNovedadesEmpleadoCasoDeUso } from '../../aplicacion/consultas/consultar-novedades-empleado.caso-de-uso';
import {
    ErrorAccesoDenegado,
    ErrorEmpleadoNoEncontrado,
    ErrorNovedadNoEncontrada,
    ErrorDatoPersonalInvalido,
} from '../../dominio/errores';

describe('T08 — Aplicación: Casos de uso de Restricciones e Indisponibilidades (PER-UC-003)', () => {
    const empresaIdStr = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empresaUuid = new IdentificadorUuid(empresaIdStr);
    const empleadoIdStr = randomUUID();
    const empleadoUuid = new IdentificadorUuid(empleadoIdStr);

    let contextoValido: ContextoSolicitud;
    let repoEmpleadosMock: jest.Mocked<RepositorioEmpleados>;
    let repoRestriccionesMock: jest.Mocked<RepositorioRestriccionesOperativas>;
    let repoIndisponibilidadesMock: jest.Mocked<RepositorioIndisponibilidades>;
    let validadorArchivoMock: jest.Mocked<ValidadorArchivoPrivado>;
    let generadorIdMock: jest.Mocked<GeneradorIdentificadores>;
    let consultaNovedadesMock: jest.Mocked<ConsultaNovedades>;
    let empleadoMock: Empleado;

    beforeEach(() => {
        contextoValido = {
            solicitudId: '018f2d5c-9c76-7889-b88d-71b34fa365bc',
            actorId: '018f2d5c-9c76-7889-b88d-71b34fa365bb',
            cuentaEmpresaId: '018f2d5c-9c76-7889-b88d-71b34fa365bb',
            empresaId: empresaIdStr,
            roles: ['ADMIN'],
            permisos: ['PER-UC-003'],
        };

        empleadoMock = Empleado.crearNuevo({
            id: empleadoUuid,
            empresaId: empresaUuid,
            documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
            nombre: NombrePersona.crear('Juan'),
            apellido: ApellidoPersona.crear('Pérez'),
            telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
            fechaInicioLaboral: new FechaCivil('2026-01-01'),
        });

        repoEmpleadosMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(empleadoMock),
            buscarPorDocumento: jest.fn().mockResolvedValue(null),
            contarActivos: jest.fn().mockResolvedValue(1),
        };

        repoRestriccionesMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
        };

        repoIndisponibilidadesMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
        };

        validadorArchivoMock = {
            validarArchivoPerteneceAEmpresa: jest.fn().mockResolvedValue(true),
        };

        generadorIdMock = {
            generar: jest.fn().mockReturnValue(randomUUID()),
        };

        consultaNovedadesMock = {
            listarRestriccionesPorEmpleado: jest.fn().mockResolvedValue([]),
            buscarRestriccionPorId: jest.fn().mockResolvedValue(null),
            listarIndisponibilidadesPorEmpleado: jest.fn().mockResolvedValue([]),
            buscarIndisponibilidadPorId: jest.fn().mockResolvedValue(null),
        };
    });

    describe('Restricciones operativas (Crear, Modificar, Anular)', () => {
        it('debe crear una RestriccionOperativa válida', async () => {
            const casoDeUso = new RegistrarRestriccionCasoDeUso(repoEmpleadosMock, repoRestriccionesMock, generadorIdMock);

            const resultado = await casoDeUso.ejecutar(
                {
                    empleadoId: empleadoIdStr,
                    tipo: 'Salud',
                    inicio: '2026-03-01',
                    fin: '2026-03-15',
                    mensajeOperativo: 'Tarea liviana',
                },
                contextoValido,
            );

            expect(resultado).toBeDefined();
            expect(resultado.tipo).toBe('Salud');
            expect(resultado.mensajeOperativo).toBe('Tarea liviana');
            expect(repoRestriccionesMock.guardar).toHaveBeenCalled();
        });

        it('debe anular una restricción con motivo y actor (PER-BR-028)', async () => {
            const restriccionIdStr = randomUUID();
            const restriccion = RestriccionOperativa.crearNueva({
                id: new IdentificadorUuid(restriccionIdStr),
                empresaId: empresaUuid,
                empleadoId: empleadoUuid,
                tipo: 'Salud',
                inicio: new FechaCivil('2026-03-01'),
                mensajeOperativo: MensajeOperativo.crear('Mensaje'),
            });

            repoRestriccionesMock.buscarPorId.mockResolvedValue(restriccion);

            const casoDeUso = new AnularRestriccionCasoDeUso(repoRestriccionesMock);

            await casoDeUso.ejecutar(
                {
                    id: restriccionIdStr,
                    motivo: 'Superada la condición médica',
                },
                contextoValido,
            );

            expect(restriccion.estaAnulada()).toBe(true);
            expect(repoRestriccionesMock.guardar).toHaveBeenCalled();
        });

        it('debe modificar una restricción correctamente', async () => {
            const restriccionIdStr = randomUUID();
            const restriccion = RestriccionOperativa.crearNueva({
                id: new IdentificadorUuid(restriccionIdStr),
                empresaId: empresaUuid,
                empleadoId: empleadoUuid,
                tipo: 'Salud',
                inicio: new FechaCivil('2026-03-01'),
                mensajeOperativo: MensajeOperativo.crear('Mensaje original'),
            });

            repoRestriccionesMock.buscarPorId.mockResolvedValue(restriccion);

            const casoDeUso = new ModificarRestriccionCasoDeUso(repoRestriccionesMock);

            const resultado = await casoDeUso.ejecutar(
                {
                    id: restriccionIdStr,
                    mensajeOperativo: 'Mensaje actualizado',
                },
                contextoValido,
            );

            expect(resultado.mensajeOperativo).toBe('Mensaje actualizado');
            expect(repoRestriccionesMock.guardar).toHaveBeenCalled();
        });

        it('debe rechazar modificación si la restricción no existe', async () => {
            repoRestriccionesMock.buscarPorId.mockResolvedValue(null);

            const casoDeUso = new ModificarRestriccionCasoDeUso(repoRestriccionesMock);

            await expect(casoDeUso.ejecutar({ id: randomUUID(), mensajeOperativo: 'Mensaje' }, contextoValido)).rejects.toThrow(
                ErrorNovedadNoEncontrada,
            );
        });

        it('debe denegar acceso si falta permiso PER-UC-003', async () => {
            const contextoSinPermiso: ContextoSolicitud = {
                solicitudId: '018f2d5c-9c76-7889-b88d-71b34fa365bc',
                actorId: '018f2d5c-9c76-7889-b88d-71b34fa365bb',
                empresaId: empresaIdStr,
                roles: ['CAPATAZ'],
                permisos: ['PER-UC-004'],
            };

            const casoDeUso = new RegistrarRestriccionCasoDeUso(repoEmpleadosMock, repoRestriccionesMock, generadorIdMock);

            await expect(
                casoDeUso.ejecutar(
                    {
                        empleadoId: empleadoIdStr,
                        tipo: 'Salud',
                        inicio: '2026-03-01',
                        mensajeOperativo: 'Liviano',
                    },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe rechazar si el Empleado no existe al crear restricción', async () => {
            repoEmpleadosMock.buscarPorId.mockResolvedValue(null);

            const casoDeUso = new RegistrarRestriccionCasoDeUso(repoEmpleadosMock, repoRestriccionesMock, generadorIdMock);

            await expect(
                casoDeUso.ejecutar(
                    {
                        empleadoId: randomUUID(),
                        tipo: 'Salud',
                        inicio: '2026-03-01',
                        mensajeOperativo: 'Liviano',
                    },
                    contextoValido,
                ),
            ).rejects.toThrow(ErrorEmpleadoNoEncontrado);
        });
    });

    describe('Indisponibilidades (Crear, Modificar, Anular)', () => {
        it('debe crear una Indisponibilidad validando el archivo adjunto si se pasa (D-05)', async () => {
            const archivoIdStr = randomUUID();
            const casoDeUso = new RegistrarIndisponibilidadCasoDeUso(
                repoEmpleadosMock,
                repoIndisponibilidadesMock,
                validadorArchivoMock,
                generadorIdMock,
            );

            const resultado = await casoDeUso.ejecutar(
                {
                    empleadoId: empleadoIdStr,
                    tipo: TipoIndisponibilidad.LICENCIA_MEDICA,
                    inicio: '2026-04-01',
                    fin: '2026-04-05',
                    mensajeOperativo: 'Reposo',
                    archivoId: archivoIdStr,
                },
                contextoValido,
            );

            expect(resultado).toBeDefined();
            expect(resultado.tipo).toBe(TipoIndisponibilidad.LICENCIA_MEDICA);
            expect(validadorArchivoMock.validarArchivoPerteneceAEmpresa).toHaveBeenCalledWith(empresaIdStr, archivoIdStr);
            expect(repoIndisponibilidadesMock.guardar).toHaveBeenCalled();
        });

        it('debe rechazar Indisponibilidad si el archivoId no pertenece a la Empresa (D-05)', async () => {
            validadorArchivoMock.validarArchivoPerteneceAEmpresa.mockResolvedValue(false);

            const casoDeUso = new RegistrarIndisponibilidadCasoDeUso(
                repoEmpleadosMock,
                repoIndisponibilidadesMock,
                validadorArchivoMock,
                generadorIdMock,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        empleadoId: empleadoIdStr,
                        tipo: TipoIndisponibilidad.LICENCIA_MEDICA,
                        inicio: '2026-04-01',
                        fin: '2026-04-05',
                        mensajeOperativo: 'Reposo',
                        archivoId: randomUUID(),
                    },
                    contextoValido,
                ),
            ).rejects.toThrow(ErrorDatoPersonalInvalido);
        });

        it('debe anular una indisponibilidad con motivo (PER-BR-028)', async () => {
            const indispIdStr = randomUUID();
            const indisponibilidad = Indisponibilidad.crearNueva({
                id: new IdentificadorUuid(indispIdStr),
                empresaId: empresaUuid,
                empleadoId: empleadoUuid,
                tipo: TipoIndisponibilidad.VACACIONES,
                inicio: new FechaCivil('2026-05-01'),
                fin: new FechaCivil('2026-05-15'),
                mensajeOperativo: MensajeOperativo.crear('Vacaciones'),
            });

            repoIndisponibilidadesMock.buscarPorId.mockResolvedValue(indisponibilidad);

            const casoDeUso = new AnularIndisponibilidadCasoDeUso(repoIndisponibilidadesMock);

            await casoDeUso.ejecutar(
                {
                    id: indispIdStr,
                    motivo: 'Reprogramación solicitada',
                },
                contextoValido,
            );

            expect(indisponibilidad.estaAnulada()).toBe(true);
            expect(repoIndisponibilidadesMock.guardar).toHaveBeenCalled();
        });

        it('debe modificar una indisponibilidad correctamente', async () => {
            const indispIdStr = randomUUID();
            const indisponibilidad = Indisponibilidad.crearNueva({
                id: new IdentificadorUuid(indispIdStr),
                empresaId: empresaUuid,
                empleadoId: empleadoUuid,
                tipo: TipoIndisponibilidad.VACACIONES,
                inicio: new FechaCivil('2026-05-01'),
                fin: new FechaCivil('2026-05-15'),
                mensajeOperativo: MensajeOperativo.crear('Vacaciones'),
            });

            repoIndisponibilidadesMock.buscarPorId.mockResolvedValue(indisponibilidad);

            const casoDeUso = new ModificarIndisponibilidadCasoDeUso(repoIndisponibilidadesMock, validadorArchivoMock);

            const resultado = await casoDeUso.ejecutar(
                {
                    id: indispIdStr,
                    mensajeOperativo: 'Vacaciones modificadas',
                },
                contextoValido,
            );

            expect(resultado.mensajeOperativo).toBe('Vacaciones modificadas');
            expect(repoIndisponibilidadesMock.guardar).toHaveBeenCalled();
        });
    });

    describe('Consultar novedades de un Empleado', () => {
        it('debe listar restricciones e indisponibilidades del empleado', async () => {
            const casoDeUso = new ConsultarNovedadesEmpleadoCasoDeUso(repoEmpleadosMock, consultaNovedadesMock);

            const resultado = await casoDeUso.ejecutar(empleadoIdStr, contextoValido);

            expect(resultado).toBeDefined();
            expect(resultado.restricciones).toEqual([]);
            expect(resultado.indisponibilidades).toEqual([]);
        });
    });
});
