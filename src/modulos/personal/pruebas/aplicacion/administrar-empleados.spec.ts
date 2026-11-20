/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import {
    ContextoSolicitud,
    GeneradorIdentificadores,
    Reloj,
    ResultadoPaginado,
    CriteriosPaginacion,
} from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { TipoDocumento, EstadoEmpleado } from '../../dominio/enumeraciones';
import { Empleado } from '../../dominio/agregados/empleado';
import { DocumentoIdentidad, NombrePersona, ApellidoPersona, TelefonoContacto } from '../../dominio/objetos-valor';
import { RepositorioEmpleados } from '../../dominio/repositorios';
import { VerificadorCupoEmpleados, ConsultaEmpleados } from '../../aplicacion/puertos';
import { RegistrarEmpleadoCasoDeUso, RegistrarEmpleadoComando } from '../../aplicacion/comandos/registrar-empleado.caso-de-uso';
import { ModificarEmpleadoCasoDeUso, ModificarEmpleadoComando } from '../../aplicacion/comandos/modificar-empleado.caso-de-uso';
import { ConsultarEmpleadoCasoDeUso } from '../../aplicacion/consultas/consultar-empleado.caso-de-uso';
import { ListarEmpleadosCasoDeUso } from '../../aplicacion/consultas/listar-empleados.caso-de-uso';
import {
    ErrorAccesoDenegado,
    ErrorDocumentoDuplicado,
    ErrorLimiteEmpleadosAlcanzado,
    ErrorEmpleadoNoEncontrado,
    ErrorVersionConflicto,
} from '../../dominio/errores';

describe('T05 — Aplicación: Casos de uso de administrar Empleados (PER-UC-001)', () => {
    const empresaIdStr = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empresaUuid = new IdentificadorUuid(empresaIdStr);

    let contextoValido: ContextoSolicitud;
    let repositorioMock: jest.Mocked<RepositorioEmpleados>;
    let verificadorCupoMock: jest.Mocked<VerificadorCupoEmpleados>;
    let generadorIdMock: jest.Mocked<GeneradorIdentificadores>;
    let relojMock: jest.Mocked<Reloj>;
    let consultaEmpleadosMock: jest.Mocked<ConsultaEmpleados>;

    beforeEach(() => {
        contextoValido = {
            solicitudId: 'sol-adm-1',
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

        generadorIdMock = {
            generar: jest.fn().mockReturnValue(randomUUID()),
        };

        relojMock = {
            ahora: jest.fn().mockReturnValue(new Date('2026-02-01T10:00:00Z')),
        };

        consultaEmpleadosMock = {
            listar: jest
                .fn()
                .mockResolvedValue(ResultadoPaginado.crear([], 0, CriteriosPaginacion.crear({ limite: 20, desplazamiento: 0 }))),
            buscarDetallePorId: jest.fn().mockResolvedValue(null),
        };
    });

    describe('RegistrarEmpleadoCasoDeUso', () => {
        const comandoValido: RegistrarEmpleadoComando = {
            tipoDocumento: TipoDocumento.DNI,
            numeroDocumento: '30123456',
            nombre: 'Juan',
            apellido: 'Pérez',
            telefonoContacto: '+54 376 4112233',
            fechaInicioLaboral: '2026-02-01',
        };

        it('debe registrar un Empleado con éxito y estado ACTIVO', async () => {
            const casoDeUso = new RegistrarEmpleadoCasoDeUso(repositorioMock, verificadorCupoMock, generadorIdMock, relojMock);

            const resultado = await casoDeUso.ejecutar(comandoValido, contextoValido);

            expect(resultado).toBeDefined();
            expect(resultado.nombre).toBe('Juan');
            expect(resultado.apellido).toBe('Pérez');
            expect(resultado.numeroDocumento).toBe('30123456');
            expect(resultado.estado).toBe(EstadoEmpleado.ACTIVO);
            expect(repositorioMock.guardar).toHaveBeenCalled();
        });

        it('debe denegar acceso si el contexto no tiene permiso PER-UC-001', async () => {
            const contextoSinPermiso: ContextoSolicitud = {
                solicitudId: 'sol-adm-2',
                actorId: '018f2d5c-9c76-7889-b88d-71b34fa365bb',
                empresaId: empresaIdStr,
                roles: ['CAPATAZ'],
                permisos: ['PER-UC-004'],
            };

            const casoDeUso = new RegistrarEmpleadoCasoDeUso(repositorioMock, verificadorCupoMock, generadorIdMock, relojMock);

            await expect(casoDeUso.ejecutar(comandoValido, contextoSinPermiso)).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe rechazar si el documento ya existe en la misma Empresa (PER-BR-002)', async () => {
            const empleadoExistente = Empleado.crearNuevo({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: empresaUuid,
                documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
                nombre: NombrePersona.crear('Existente'),
                apellido: ApellidoPersona.crear('Existente'),
                telefonoContacto: TelefonoContacto.crear('+54 376 000000'),
                fechaInicioLaboral: new FechaCivil('2026-01-01'),
            });

            repositorioMock.buscarPorDocumento.mockResolvedValue(empleadoExistente);

            const casoDeUso = new RegistrarEmpleadoCasoDeUso(repositorioMock, verificadorCupoMock, generadorIdMock, relojMock);

            await expect(casoDeUso.ejecutar(comandoValido, contextoValido)).rejects.toThrow(ErrorDocumentoDuplicado);
        });

        it('debe rechazar si se supera el cupo de Empleados activos (PER-BR-006)', async () => {
            verificadorCupoMock.verificarCupoDisponible.mockResolvedValue(false);

            const casoDeUso = new RegistrarEmpleadoCasoDeUso(repositorioMock, verificadorCupoMock, generadorIdMock, relojMock);

            await expect(casoDeUso.ejecutar(comandoValido, contextoValido)).rejects.toThrow(ErrorLimiteEmpleadosAlcanzado);
        });
    });

    describe('ModificarEmpleadoCasoDeUso', () => {
        let empleadoGuardado: Empleado;
        const empleadoIdStr = randomUUID();

        beforeEach(() => {
            empleadoGuardado = Empleado.crearNuevo({
                id: new IdentificadorUuid(empleadoIdStr),
                empresaId: empresaUuid,
                documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
                nombre: NombrePersona.crear('Juan'),
                apellido: ApellidoPersona.crear('Pérez'),
                telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
                fechaInicioLaboral: new FechaCivil('2026-01-01'),
            });
        });

        it('debe modificar datos del Empleado correctamente', async () => {
            repositorioMock.buscarPorId.mockResolvedValue(empleadoGuardado);

            const casoDeUso = new ModificarEmpleadoCasoDeUso(repositorioMock);

            const comando: ModificarEmpleadoComando = {
                id: empleadoIdStr,
                nombre: 'Juan Carlos',
                telefonoContacto: '+54 376 9998877',
            };

            const resultado = await casoDeUso.ejecutar(comando, contextoValido);

            expect(resultado.nombre).toBe('Juan Carlos');
            expect(resultado.telefonoContacto).toBe('+54 376 9998877');
            expect(repositorioMock.guardar).toHaveBeenCalled();
        });

        it('debe rechazar modificación si el Empleado no existe', async () => {
            repositorioMock.buscarPorId.mockResolvedValue(null);

            const casoDeUso = new ModificarEmpleadoCasoDeUso(repositorioMock);

            await expect(casoDeUso.ejecutar({ id: empleadoIdStr, nombre: 'Nuevo' }, contextoValido)).rejects.toThrow(
                ErrorEmpleadoNoEncontrado,
            );
        });

        it('debe rechazar si la versión esperada no coincide (concurrencia optimista)', async () => {
            repositorioMock.buscarPorId.mockResolvedValue(empleadoGuardado);

            const casoDeUso = new ModificarEmpleadoCasoDeUso(repositorioMock);

            await expect(
                casoDeUso.ejecutar({ id: empleadoIdStr, versionEsperada: 99, nombre: 'Nuevo' }, contextoValido),
            ).rejects.toThrow(ErrorVersionConflicto);
        });
    });

    describe('ConsultarEmpleadoCasoDeUso', () => {
        it('debe retornar el detalle del Empleado si existe', async () => {
            const detalleMock = {
                id: '018f2d5c-9c76-7889-b88d-71b34fa365bc',
                empresaId: empresaIdStr,
                tipoDocumento: 'DNI',
                numeroDocumento: '30123456',
                nombre: 'Juan',
                apellido: 'Pérez',
                telefonoContacto: '+54 376 4112233',
                estado: 'ACTIVO',
                version: 1,
                creadoEn: '2026-01-01T00:00:00.000Z',
                actualizadoEn: '2026-01-01T00:00:00.000Z',
                periodosLaborales: [],
                contactosEmergencia: [],
                licencias: [],
            };

            consultaEmpleadosMock.buscarDetallePorId.mockResolvedValue(detalleMock);

            const casoDeUso = new ConsultarEmpleadoCasoDeUso(consultaEmpleadosMock);
            const resultado = await casoDeUso.ejecutar('018f2d5c-9c76-7889-b88d-71b34fa365bc', contextoValido);

            expect(resultado).toEqual(detalleMock);
        });

        it('debe lanzar ErrorEmpleadoNoEncontrado si no existe', async () => {
            consultaEmpleadosMock.buscarDetallePorId.mockResolvedValue(null);

            const casoDeUso = new ConsultarEmpleadoCasoDeUso(consultaEmpleadosMock);

            await expect(casoDeUso.ejecutar('018f2d5c-9c76-7889-b88d-71b34fa365bc', contextoValido)).rejects.toThrow(
                ErrorEmpleadoNoEncontrado,
            );
        });
    });

    describe('ListarEmpleadosCasoDeUso', () => {
        it('debe retornar listado paginado', async () => {
            const casoDeUso = new ListarEmpleadosCasoDeUso(consultaEmpleadosMock);
            const resultado = await casoDeUso.ejecutar({ limite: 20, desplazamiento: 0 }, undefined, contextoValido);

            expect(resultado).toBeDefined();
            expect(resultado.datos).toEqual([]);
            expect(consultaEmpleadosMock.listar).toHaveBeenCalled();
        });
    });
});
