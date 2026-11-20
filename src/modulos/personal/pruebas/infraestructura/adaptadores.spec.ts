import { randomUUID } from 'crypto';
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
import {
    AdaptadorVerificadorCupo,
    AdaptadorValidadorArchivo,
    AdaptadorCoordinadorAcceso,
    AdaptadorVerificadorEmpleadoPublico,
} from '../../infraestructura/adaptadores';

describe('T11 — Infraestructura: Adaptadores de Integración (SUS, ARC, ACC, PER-Público)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empleadoId = randomUUID();

    describe('AdaptadorVerificadorCupo (SUS - D-04)', () => {
        it('debe permitir si los activos actuales están bajo el límite configurado', async () => {
            const adaptador = new AdaptadorVerificadorCupo(10);
            const disponible = await adaptador.verificarCupoDisponible(empresaId, 5);
            expect(disponible).toBe(true);
        });

        it('debe denegar si se alcanza o supera el límite configurado', async () => {
            const adaptador = new AdaptadorVerificadorCupo(5);
            const disponible = await adaptador.verificarCupoDisponible(empresaId, 5);
            expect(disponible).toBe(false);
        });

        it('permite sobrescribir el cupo por empresa', async () => {
            const adaptador = new AdaptadorVerificadorCupo(5);
            adaptador.configurarCupo(empresaId, 20);
            const disponible = await adaptador.verificarCupoDisponible(empresaId, 10);
            expect(disponible).toBe(true);
        });
    });

    describe('AdaptadorValidadorArchivo (ARC - D-05)', () => {
        it('debe validar true solo si el archivo fue registrado para la misma empresa', async () => {
            const adaptador = new AdaptadorValidadorArchivo();
            const archivoId = randomUUID();
            adaptador.registrarArchivo(empresaId, archivoId);

            const validoMismaEmpresa = await adaptador.validarArchivoPerteneceAEmpresa(empresaId, archivoId);
            const validoOtraEmpresa = await adaptador.validarArchivoPerteneceAEmpresa(randomUUID(), archivoId);
            const inexistente = await adaptador.validarArchivoPerteneceAEmpresa(empresaId, randomUUID());

            expect(validoMismaEmpresa).toBe(true);
            expect(validoOtraEmpresa).toBe(false);
            expect(inexistente).toBe(false);
        });
    });

    describe('AdaptadorCoordinadorAcceso (ACC - D-03)', () => {
        it('debe coordinar la habilitación, suspensión y revocación de acceso', async () => {
            const clienteAccMock = {
                habilitar: jest.fn().mockResolvedValue({
                    cuentaId: 'cuenta-123',
                    usuarioId: 'usr-123',
                    rol: 'CAPATAZ',
                    estado: 'ACTIVA',
                }),
                suspender: jest.fn().mockResolvedValue(undefined),
                revocar: jest.fn().mockResolvedValue(undefined),
            };

            const adaptador = new AdaptadorCoordinadorAcceso(clienteAccMock);

            const resHabilitar = await adaptador.habilitarAcceso({
                empresaId,
                empleadoId,
                rol: 'CAPATAZ',
                correo: 'juan@test.com',
            });
            expect(resHabilitar.cuentaId).toBe('cuenta-123');
            expect(clienteAccMock.habilitar).toHaveBeenCalledWith({
                empresaId,
                empleadoId,
                rol: 'CAPATAZ',
                correo: 'juan@test.com',
            });

            await adaptador.suspenderYRevocarAcceso({
                empresaId,
                empleadoId,
                motivo: 'Inactivación laboral',
            });
            expect(clienteAccMock.suspender).toHaveBeenCalledWith({
                empresaId,
                empleadoId,
                motivo: 'Inactivación laboral',
            });

            await adaptador.revocarAcceso({ empresaId, empleadoId });
            expect(clienteAccMock.revocar).toHaveBeenCalledWith({ empresaId, empleadoId });
        });
    });

    describe('AdaptadorVerificadorEmpleadoPublico (PER Contract para ACC)', () => {
        let repoEmpleadosMock: jest.Mocked<RepositorioEmpleados>;

        beforeEach(() => {
            repoEmpleadosMock = {
                guardar: jest.fn(),
                buscarPorId: jest.fn(),
                buscarPorDocumento: jest.fn(),
                contarActivos: jest.fn(),
            };
        });

        it('debe retornar true si el empleado existe, pertenece a la empresa y está ACTIVO', async () => {
            const empleado = Empleado.crearNuevo({
                id: new IdentificadorUuid(empleadoId),
                empresaId: new IdentificadorUuid(empresaId),
                documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
                nombre: NombrePersona.crear('Juan'),
                apellido: ApellidoPersona.crear('Pérez'),
                telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
                fechaInicioLaboral: new FechaCivil('2026-01-01'),
            });

            repoEmpleadosMock.buscarPorId.mockResolvedValue(empleado);

            const adaptador = new AdaptadorVerificadorEmpleadoPublico(repoEmpleadosMock);
            const esActivo = await adaptador.verificarEmpleadoActivo(empresaId, empleadoId);
            expect(esActivo).toBe(true);
        });

        it('debe retornar false si el empleado no existe o está INACTIVO', async () => {
            repoEmpleadosMock.buscarPorId.mockResolvedValue(null);

            const adaptador = new AdaptadorVerificadorEmpleadoPublico(repoEmpleadosMock);
            const esActivoInexistente = await adaptador.verificarEmpleadoActivo(empresaId, empleadoId);
            expect(esActivoInexistente).toBe(false);

            const empleadoInactivo = Empleado.crearNuevo({
                id: new IdentificadorUuid(empleadoId),
                empresaId: new IdentificadorUuid(empresaId),
                documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
                nombre: NombrePersona.crear('Juan'),
                apellido: ApellidoPersona.crear('Pérez'),
                telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
                fechaInicioLaboral: new FechaCivil('2026-01-01'),
            });
            empleadoInactivo.inactivar(new FechaCivil('2026-02-01'), MotivoFinPeriodo.crear('Baja'));
            repoEmpleadosMock.buscarPorId.mockResolvedValue(empleadoInactivo);

            const esActivoInactivo = await adaptador.verificarEmpleadoActivo(empresaId, empleadoId);
            expect(esActivoInactivo).toBe(false);
        });

        it('debe proyectar lectura pública de empleado', async () => {
            const empleado = Empleado.crearNuevo({
                id: new IdentificadorUuid(empleadoId),
                empresaId: new IdentificadorUuid(empresaId),
                documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
                nombre: NombrePersona.crear('Juan'),
                apellido: ApellidoPersona.crear('Pérez'),
                telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
                fechaInicioLaboral: new FechaCivil('2026-01-01'),
            });

            repoEmpleadosMock.buscarPorId.mockResolvedValue(empleado);

            const adaptador = new AdaptadorVerificadorEmpleadoPublico(repoEmpleadosMock);
            const publico = await adaptador.obtenerEmpleadoPublico(empresaId, empleadoId);

            expect(publico).not.toBeNull();
            expect(publico?.id).toBe(empleadoId);
            expect(publico?.empresaId).toBe(empresaId);
            expect(publico?.nombre).toBe('Juan');
            expect(publico?.apellido).toBe('Pérez');
            expect(publico?.estado).toBe(EstadoEmpleado.ACTIVO);
        });
    });
});
