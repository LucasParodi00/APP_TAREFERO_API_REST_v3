/* eslint-disable @typescript-eslint/unbound-method */
import { Response } from 'express';
import { randomUUID } from 'crypto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { TipoDocumento, EstadoEmpleado } from '../../dominio/enumeraciones';
import { EmpleadoResumenLectura, RestriccionOperativaLectura } from '../../aplicacion/modelos-lectura';
import {
    RegistrarEmpleadoCasoDeUso,
    ModificarEmpleadoCasoDeUso,
    InactivarEmpleadoCasoDeUso,
    ReactivarEmpleadoCasoDeUso,
    HabilitarAccesoEmpleadoCasoDeUso,
    RevocarAccesoEmpleadoCasoDeUso,
    RegistrarRestriccionCasoDeUso,
    ModificarRestriccionCasoDeUso,
    AnularRestriccionCasoDeUso,
    RegistrarIndisponibilidadCasoDeUso,
    ModificarIndisponibilidadCasoDeUso,
    AnularIndisponibilidadCasoDeUso,
} from '../../aplicacion/comandos';
import {
    ConsultarEmpleadoCasoDeUso,
    ListarEmpleadosCasoDeUso,
    ConsultarNovedadesEmpleadoCasoDeUso,
} from '../../aplicacion/consultas';
import { ControladorEmpleados, ControladorNovedadesPersonal } from '../../presentacion/controladores';

describe('T12 — Presentación: Controladores HTTP y DTOs de Personal (OpenAPI)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empleadoId = randomUUID();
    const contexto: ContextoSolicitud = {
        solicitudId: 'solicitud-123',
        actorId: 'usuario-123',
        roles: ['ADMIN'],
        empresaId,
        permisos: ['PER-UC-001', 'PER-UC-002', 'PER-UC-003'],
    };

    let resMock: jest.Mocked<Response>;

    beforeEach(() => {
        resMock = {
            setHeader: jest.fn().mockReturnThis(),
            status: jest.fn().mockReturnThis(),
            send: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as jest.Mocked<Response>;
    });

    describe('ControladorEmpleados', () => {
        let registrarEmpleadoCasoDeUso: jest.Mocked<RegistrarEmpleadoCasoDeUso>;
        let modificarEmpleadoCasoDeUso: jest.Mocked<ModificarEmpleadoCasoDeUso>;
        let inactivarEmpleadoCasoDeUso: jest.Mocked<InactivarEmpleadoCasoDeUso>;
        let reactivarEmpleadoCasoDeUso: jest.Mocked<ReactivarEmpleadoCasoDeUso>;
        let habilitarAccesoEmpleadoCasoDeUso: jest.Mocked<HabilitarAccesoEmpleadoCasoDeUso>;
        let revocarAccesoEmpleadoCasoDeUso: jest.Mocked<RevocarAccesoEmpleadoCasoDeUso>;
        let consultarEmpleadoCasoDeUso: jest.Mocked<ConsultarEmpleadoCasoDeUso>;
        let listarEmpleadosCasoDeUso: jest.Mocked<ListarEmpleadosCasoDeUso>;
        let controlador: ControladorEmpleados;

        beforeEach(() => {
            registrarEmpleadoCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<RegistrarEmpleadoCasoDeUso>;
            modificarEmpleadoCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<ModificarEmpleadoCasoDeUso>;
            inactivarEmpleadoCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<InactivarEmpleadoCasoDeUso>;
            reactivarEmpleadoCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<ReactivarEmpleadoCasoDeUso>;
            habilitarAccesoEmpleadoCasoDeUso = {
                ejecutar: jest.fn(),
            } as unknown as jest.Mocked<HabilitarAccesoEmpleadoCasoDeUso>;
            revocarAccesoEmpleadoCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<RevocarAccesoEmpleadoCasoDeUso>;
            consultarEmpleadoCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<ConsultarEmpleadoCasoDeUso>;
            listarEmpleadosCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<ListarEmpleadosCasoDeUso>;

            controlador = new ControladorEmpleados(
                registrarEmpleadoCasoDeUso,
                modificarEmpleadoCasoDeUso,
                inactivarEmpleadoCasoDeUso,
                reactivarEmpleadoCasoDeUso,
                habilitarAccesoEmpleadoCasoDeUso,
                revocarAccesoEmpleadoCasoDeUso,
                consultarEmpleadoCasoDeUso,
                listarEmpleadosCasoDeUso,
            );
        });

        it('POST /empleados debe registrar y colocar cabecera ETag', async () => {
            registrarEmpleadoCasoDeUso.ejecutar.mockResolvedValue({
                id: empleadoId,
                version: 1,
            } as unknown as EmpleadoResumenLectura);

            const resultado = await controlador.registrar(
                {
                    tipoDocumento: TipoDocumento.DNI,
                    numeroDocumento: '30123456',
                    nombre: 'Juan',
                    apellido: 'Pérez',
                    telefonoContacto: '+54 376 4112233',
                    fechaInicioLaboral: '2026-01-01',
                },
                contexto,
                resMock,
                'idem-key-1',
            );

            expect(resultado.id).toBe(empleadoId);
            expect(resultado.version).toBe(1);
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"1"');
        });

        it('GET /empleados/:id debe consultar y colocar ETag', async () => {
            consultarEmpleadoCasoDeUso.ejecutar.mockResolvedValue({
                id: empleadoId,
                empresaId,
                tipoDocumento: TipoDocumento.DNI,
                numeroDocumento: '30123456',
                nombre: 'Juan',
                apellido: 'Pérez',
                telefonoContacto: '+54 376 4112233',
                estado: EstadoEmpleado.ACTIVO,
                version: 3,
                creadoEn: '2026-01-01T00:00:00.000Z',
                actualizadoEn: '2026-01-01T00:00:00.000Z',
                periodosLaborales: [],
                contactosEmergencia: [],
                licencias: [],
            });

            const resultado = await controlador.consultar(empleadoId, contexto, resMock);
            expect(resultado.id).toBe(empleadoId);
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"3"');
        });

        it('PATCH /empleados/:id debe validar If-Match y modificar', async () => {
            modificarEmpleadoCasoDeUso.ejecutar.mockResolvedValue({
                id: empleadoId,
                version: 2,
            } as unknown as EmpleadoResumenLectura);

            const resultado = await controlador.modificar(
                empleadoId,
                { telefonoContacto: '+54 376 4998877' },
                1,
                contexto,
                resMock,
            );

            expect(resultado.version).toBe(2);
            expect(modificarEmpleadoCasoDeUso.ejecutar).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: empleadoId,
                    versionEsperada: 1,
                    telefonoContacto: '+54 376 4998877',
                }),
                contexto,
            );
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"2"');
        });

        it('POST /empleados/:id/inactivar debe ejecutar inactivación coordinada', async () => {
            inactivarEmpleadoCasoDeUso.ejecutar.mockResolvedValue({
                id: empleadoId,
                version: 2,
            } as unknown as EmpleadoResumenLectura);

            const resultado = await controlador.inactivar(
                empleadoId,
                { fechaFin: '2026-02-01', motivoFin: 'Renuncia voluntaria' },
                1,
                contexto,
                resMock,
            );

            expect(resultado.version).toBe(2);
            expect(inactivarEmpleadoCasoDeUso.ejecutar).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: empleadoId,
                    versionEsperada: 1,
                    fechaFin: '2026-02-01',
                    motivoFin: 'Renuncia voluntaria',
                }),
                contexto,
            );
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"2"');
        });

        it('POST /empleados/:id/reactivar debe ejecutar reactivación', async () => {
            reactivarEmpleadoCasoDeUso.ejecutar.mockResolvedValue({
                id: empleadoId,
                version: 3,
            } as unknown as EmpleadoResumenLectura);

            const resultado = await controlador.reactivar(empleadoId, { fechaReingreso: '2026-03-01' }, 2, contexto, resMock);

            expect(resultado.version).toBe(3);
            expect(reactivarEmpleadoCasoDeUso.ejecutar).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: empleadoId,
                    versionEsperada: 2,
                    fechaInicio: '2026-03-01',
                }),
                contexto,
            );
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"3"');
        });

        it('POST /empleados/:id/acceso/habilitar y revocar', async () => {
            habilitarAccesoEmpleadoCasoDeUso.ejecutar.mockResolvedValue({
                cuentaId: 'cuenta-999',
                usuarioId: 'usr-999',
                rol: 'CAPATAZ',
                estado: 'ACTIVA',
            });
            revocarAccesoEmpleadoCasoDeUso.ejecutar.mockResolvedValue(undefined);

            const resHab = await controlador.habilitarAcceso(
                empleadoId,
                {
                    correoAcceso: 'juan@test.com',
                    contrasenia: 'SecretPass12345!',
                    accesoWeb: true,
                    accesoMovil: false,
                    roles: ['CAPATAZ'],
                },
                contexto,
            );
            expect(resHab.cuentaEmpresaId).toBe('cuenta-999');

            await controlador.revocarAcceso(empleadoId, contexto);
            expect(revocarAccesoEmpleadoCasoDeUso.ejecutar).toHaveBeenCalledWith(empleadoId, contexto);
        });
    });

    describe('ControladorNovedadesPersonal', () => {
        let registrarRestriccionCasoDeUso: jest.Mocked<RegistrarRestriccionCasoDeUso>;
        let modificarRestriccionCasoDeUso: jest.Mocked<ModificarRestriccionCasoDeUso>;
        let anularRestriccionCasoDeUso: jest.Mocked<AnularRestriccionCasoDeUso>;
        let registrarIndisponibilidadCasoDeUso: jest.Mocked<RegistrarIndisponibilidadCasoDeUso>;
        let modificarIndisponibilidadCasoDeUso: jest.Mocked<ModificarIndisponibilidadCasoDeUso>;
        let anularIndisponibilidadCasoDeUso: jest.Mocked<AnularIndisponibilidadCasoDeUso>;
        let consultarNovedadesEmpleadoCasoDeUso: jest.Mocked<ConsultarNovedadesEmpleadoCasoDeUso>;
        let controlador: ControladorNovedadesPersonal;

        beforeEach(() => {
            registrarRestriccionCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<RegistrarRestriccionCasoDeUso>;
            modificarRestriccionCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<ModificarRestriccionCasoDeUso>;
            anularRestriccionCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<AnularRestriccionCasoDeUso>;
            registrarIndisponibilidadCasoDeUso = {
                ejecutar: jest.fn(),
            } as unknown as jest.Mocked<RegistrarIndisponibilidadCasoDeUso>;
            modificarIndisponibilidadCasoDeUso = {
                ejecutar: jest.fn(),
            } as unknown as jest.Mocked<ModificarIndisponibilidadCasoDeUso>;
            anularIndisponibilidadCasoDeUso = { ejecutar: jest.fn() } as unknown as jest.Mocked<AnularIndisponibilidadCasoDeUso>;
            consultarNovedadesEmpleadoCasoDeUso = {
                ejecutar: jest.fn(),
            } as unknown as jest.Mocked<ConsultarNovedadesEmpleadoCasoDeUso>;

            controlador = new ControladorNovedadesPersonal(
                registrarRestriccionCasoDeUso,
                modificarRestriccionCasoDeUso,
                anularRestriccionCasoDeUso,
                registrarIndisponibilidadCasoDeUso,
                modificarIndisponibilidadCasoDeUso,
                anularIndisponibilidadCasoDeUso,
                consultarNovedadesEmpleadoCasoDeUso,
            );
        });

        it('POST /empleados/:empleadoId/restricciones y PATCH con If-Match', async () => {
            const restriccionId = randomUUID();
            registrarRestriccionCasoDeUso.ejecutar.mockResolvedValue({
                id: restriccionId,
                version: 1,
            } as unknown as RestriccionOperativaLectura);

            const resReg = await controlador.registrarRestriccion(
                empleadoId,
                {
                    tipo: 'Médica',
                    inicio: '2026-02-01',
                    mensajeOperativo: 'Sin tareas pesadas',
                },
                contexto,
                resMock,
            );
            expect(resReg.id).toBe(restriccionId);
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"1"');

            modificarRestriccionCasoDeUso.ejecutar.mockResolvedValue({
                id: restriccionId,
                version: 2,
            } as unknown as RestriccionOperativaLectura);

            const resMod = await controlador.modificarRestriccion(
                empleadoId,
                restriccionId,
                { mensajeOperativo: 'Actualizado' },
                1,
                contexto,
                resMock,
            );
            expect(resMod.version).toBe(2);
            expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"2"');
        });

        it('POST anular restricción y anular indisponibilidad con If-Match', async () => {
            const restriccionId = randomUUID();
            const indisponibilidadId = randomUUID();

            anularRestriccionCasoDeUso.ejecutar.mockResolvedValue({
                id: restriccionId,
                version: 2,
            });
            anularIndisponibilidadCasoDeUso.ejecutar.mockResolvedValue({
                id: indisponibilidadId,
                version: 2,
            });

            await controlador.anularRestriccion(empleadoId, restriccionId, { motivo: 'Error en carga' }, 1, contexto, resMock);
            expect(anularRestriccionCasoDeUso.ejecutar).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: restriccionId,
                    versionEsperada: 1,
                    motivo: 'Error en carga',
                }),
                contexto,
            );

            await controlador.anularIndisponibilidad(
                empleadoId,
                indisponibilidadId,
                { motivo: 'Cancelación de permiso' },
                1,
                contexto,
                resMock,
            );
            expect(anularIndisponibilidadCasoDeUso.ejecutar).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: indisponibilidadId,
                    versionEsperada: 1,
                    motivo: 'Cancelación de permiso',
                }),
                contexto,
            );
        });
    });
});
