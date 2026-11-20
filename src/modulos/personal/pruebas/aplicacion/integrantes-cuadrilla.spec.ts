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
import { IncorporarIntegranteCuadrillaCasoDeUso } from '../../aplicacion/comandos/incorporar-integrante-cuadrilla.caso-de-uso';
import { RetirarIntegranteCuadrillaCasoDeUso } from '../../aplicacion/comandos/retirar-integrante-cuadrilla.caso-de-uso';
import {
    ErrorCapatazNoResponsable,
    ErrorEmpleadoNoEncontrado,
    ErrorMembresiaCuadrillaInvalida,
    ErrorMembresiaSuperpuesta,
    ErrorTransicionCuadrillaInvalida,
} from '../../dominio/errores';

describe('T06 — Aplicación: Incorporar y Retirar Integrantes de Cuadrilla (PER-UC-005, PER-BR-013, PER-BR-014)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const capatazResponsableId = '018f2d5c-9c76-7889-b88d-71b34fa365bb';
    const otroCapatazId = '018f2d5c-9c76-7889-b88d-71b34fa365bc';
    const cuadrillaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';
    const empleadoActivoId = '018f2d5c-9c76-7889-b88d-71b34fa365c1';
    const empleadoInactivoId = '018f2d5c-9c76-7889-b88d-71b34fa365c2';

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-1',
        empleadoId: capatazResponsableId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-005'],
        empresaId,
    };

    const contextoOtroCapataz: ContextoSolicitud = {
        solicitudId: 'sol-2',
        actorId: 'usr-2',
        empleadoId: otroCapatazId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-005'],
        empresaId,
    };

    let repoCuadrillas: jest.Mocked<RepositorioCuadrillas>;
    let repoEmpleados: jest.Mocked<RepositorioEmpleados>;
    let cuadrilla: Cuadrilla;
    let empleadoActivo: Empleado;
    let empleadoInactivo: Empleado;

    let incorporarIntegrante: IncorporarIntegranteCuadrillaCasoDeUso;
    let retirarIntegrante: RetirarIntegranteCuadrillaCasoDeUso;

    beforeEach(() => {
        cuadrilla = Cuadrilla.crearNueva({
            id: new IdentificadorUuid(cuadrillaId),
            empresaId: new IdentificadorUuid(empresaId),
            codigo: CodigoCuadrilla.crear('A01'),
            nombre: NombreCuadrilla.crear('Cuadrilla Los Pinos'),
            creadorEmpleadoId: new IdentificadorUuid(capatazResponsableId),
            ahora: new FechaHoraUtc('2026-02-01T10:00:00.000Z'),
        });

        empleadoActivo = Empleado.crearNuevo({
            id: new IdentificadorUuid(empleadoActivoId),
            empresaId: new IdentificadorUuid(empresaId),
            documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
            nombre: NombrePersona.crear('Juan'),
            apellido: ApellidoPersona.crear('Pérez'),
            telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
            fechaInicioLaboral: new FechaCivil('2026-01-01'),
        });

        empleadoInactivo = Empleado.crearNuevo({
            id: new IdentificadorUuid(empleadoInactivoId),
            empresaId: new IdentificadorUuid(empresaId),
            documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30999888'),
            nombre: NombrePersona.crear('Carlos'),
            apellido: ApellidoPersona.crear('Baja'),
            telefonoContacto: TelefonoContacto.crear('+54 376 4998877'),
            fechaInicioLaboral: new FechaCivil('2025-01-01'),
        });
        empleadoInactivo.inactivar(new FechaCivil('2025-12-31'), MotivoFinPeriodo.crear('Baja voluntaria'));

        repoCuadrillas = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(cuadrilla),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            obtenerUltimoOrdinal: jest.fn().mockResolvedValue(1),
        };

        repoEmpleados = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockImplementation((_empresa: IdentificadorUuid, id: IdentificadorUuid) => {
                if (id.valor === empleadoActivoId) return Promise.resolve(empleadoActivo);
                if (id.valor === empleadoInactivoId) return Promise.resolve(empleadoInactivo);
                return Promise.resolve(null);
            }),
            buscarPorDocumento: jest.fn().mockResolvedValue(null),
            contarActivos: jest.fn().mockResolvedValue(1),
        };

        incorporarIntegrante = new IncorporarIntegranteCuadrillaCasoDeUso(repoCuadrillas, repoEmpleados);
        retirarIntegrante = new RetirarIntegranteCuadrillaCasoDeUso(repoCuadrillas);
    });

    describe('Incorporar integrante (PER-BR-013, PER-BR-014)', () => {
        it('debe incorporar a un Empleado ACTIVO a la Cuadrilla', async () => {
            const res = await incorporarIntegrante.ejecutar(
                {
                    cuadrillaId,
                    empleadoId: empleadoActivoId,
                    fechaInicio: '2026-02-01',
                    versionEsperada: 1,
                },
                contextoCapataz,
            );

            expect(res.cantidadIntegrantesActivos).toBe(1);
            expect(cuadrilla.esIntegranteVigente(new IdentificadorUuid(empleadoActivoId))).toBe(true);
            expect(repoCuadrillas.guardar).toHaveBeenCalled();
        });

        it('debe rechazar la incorporación si el Empleado no está ACTIVO (PER-BR-013)', async () => {
            await expect(
                incorporarIntegrante.ejecutar(
                    {
                        cuadrillaId,
                        empleadoId: empleadoInactivoId,
                        fechaInicio: '2026-02-01',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorMembresiaCuadrillaInvalida);
        });

        it('debe rechazar la incorporación si el Empleado no existe en la Empresa', async () => {
            await expect(
                incorporarIntegrante.ejecutar(
                    {
                        cuadrillaId,
                        empleadoId: '018f2d5c-9c76-7889-b88d-71b34fa36599',
                        fechaInicio: '2026-02-01',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorEmpleadoNoEncontrado);
        });

        it('debe rechazar si la Cuadrilla está INACTIVA (PER-BR-010)', async () => {
            cuadrilla.inactivar(new FechaHoraUtc('2026-02-01T10:00:00.000Z'));

            await expect(
                incorporarIntegrante.ejecutar(
                    {
                        cuadrillaId,
                        empleadoId: empleadoActivoId,
                        fechaInicio: '2026-02-01',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorTransicionCuadrillaInvalida);
        });

        it('debe rechazar si el Empleado ya es integrante vigente (PER-BR-014)', async () => {
            cuadrilla.incorporarIntegrante(new IdentificadorUuid(empleadoActivoId), new FechaCivil('2026-02-01'));

            await expect(
                incorporarIntegrante.ejecutar(
                    {
                        cuadrillaId,
                        empleadoId: empleadoActivoId,
                        fechaInicio: '2026-02-05',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorMembresiaSuperpuesta);
        });

        it('debe rechazar con PER_CAPATAZ_NO_RESPONSABLE si otro Capataz intenta operar (PER-BR-011)', async () => {
            await expect(
                incorporarIntegrante.ejecutar(
                    {
                        cuadrillaId,
                        empleadoId: empleadoActivoId,
                        fechaInicio: '2026-02-01',
                    },
                    contextoOtroCapataz,
                ),
            ).rejects.toThrow(ErrorCapatazNoResponsable);
        });
    });

    describe('Retirar integrante (PER-BR-014)', () => {
        beforeEach(() => {
            cuadrilla.incorporarIntegrante(new IdentificadorUuid(empleadoActivoId), new FechaCivil('2026-02-01'));
        });

        it('debe retirar a un integrante vigente cerrando su período', async () => {
            const res = await retirarIntegrante.ejecutar(
                {
                    cuadrillaId,
                    empleadoId: empleadoActivoId,
                    fechaFin: '2026-02-15',
                    versionEsperada: 2,
                },
                contextoCapataz,
            );

            expect(res.cantidadIntegrantesActivos).toBe(0);
            expect(cuadrilla.esIntegranteVigente(new IdentificadorUuid(empleadoActivoId))).toBe(false);
            expect(repoCuadrillas.guardar).toHaveBeenCalled();
        });

        it('debe dejar el liderazgo vacante si el integrante retirado era el líder vigente (PER-BR-014)', async () => {
            cuadrilla.designarLider(new IdentificadorUuid(empleadoActivoId), new FechaCivil('2026-02-01'));
            expect(cuadrilla.liderVigente()).not.toBeNull();

            const res = await retirarIntegrante.ejecutar(
                {
                    cuadrillaId,
                    empleadoId: empleadoActivoId,
                    fechaFin: '2026-02-15',
                },
                contextoCapataz,
            );

            expect(res.liderActualId).toBeUndefined();
            expect(cuadrilla.liderVigente()).toBeNull();
        });
    });
});
