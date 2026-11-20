/* eslint-disable @typescript-eslint/unbound-method */
import { IdentificadorUuid, FechaHoraUtc } from '../../../../comun/dominio';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { EstadoCuadrilla } from '../../dominio/enumeraciones';
import { CodigoCuadrilla, NombreCuadrilla } from '../../dominio/objetos-valor';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { Cuadrilla } from '../../dominio/agregados/cuadrilla';
import { ModificarCuadrillaCasoDeUso } from '../../aplicacion/comandos/modificar-cuadrilla.caso-de-uso';
import { InactivarCuadrillaCasoDeUso } from '../../aplicacion/comandos/inactivar-cuadrilla.caso-de-uso';
import { ReactivarCuadrillaCasoDeUso } from '../../aplicacion/comandos/reactivar-cuadrilla.caso-de-uso';
import {
    ErrorAccesoDenegado,
    ErrorCapatazNoResponsable,
    ErrorCuadrillaNoEncontrada,
    ErrorTransicionCuadrillaInvalida,
    ErrorVersionConflicto,
} from '../../dominio/errores';

describe('T05 — Aplicación: Modificar, Inactivar y Reactivar Cuadrilla (PER-UC-005, PER-BR-010, PER-BR-011)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const capatazResponsableId = '018f2d5c-9c76-7889-b88d-71b34fa365bb';
    const otroCapatazId = '018f2d5c-9c76-7889-b88d-71b34fa365bc';
    const cuadrillaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';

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

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-3',
        actorId: 'usr-admin',
        roles: ['ADMIN'],
        permisos: ['PER-UC-005'],
        empresaId,
    };

    let repoCuadrillas: jest.Mocked<RepositorioCuadrillas>;
    let reloj: { ahora: jest.Mock };
    let cuadrillaActiva: Cuadrilla;

    let modificarCuadrilla: ModificarCuadrillaCasoDeUso;
    let inactivarCuadrilla: InactivarCuadrillaCasoDeUso;
    let reactivarCuadrilla: ReactivarCuadrillaCasoDeUso;

    beforeEach(() => {
        cuadrillaActiva = Cuadrilla.crearNueva({
            id: new IdentificadorUuid(cuadrillaId),
            empresaId: new IdentificadorUuid(empresaId),
            codigo: CodigoCuadrilla.crear('A01'),
            nombre: NombreCuadrilla.crear('Cuadrilla Original'),
            creadorEmpleadoId: new IdentificadorUuid(capatazResponsableId),
            ahora: new FechaHoraUtc('2026-02-01T10:00:00.000Z'),
        });

        repoCuadrillas = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(cuadrillaActiva),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            obtenerUltimoOrdinal: jest.fn().mockResolvedValue(1),
        };

        reloj = {
            ahora: jest.fn().mockReturnValue(new Date('2026-02-05T12:00:00.000Z')),
        };

        modificarCuadrilla = new ModificarCuadrillaCasoDeUso(repoCuadrillas, reloj);
        inactivarCuadrilla = new InactivarCuadrillaCasoDeUso(repoCuadrillas, reloj);
        reactivarCuadrilla = new ReactivarCuadrillaCasoDeUso(repoCuadrillas, reloj);
    });

    describe('ModificarCuadrillaCasoDeUso', () => {
        it('debe modificar el nombre si es el Capataz responsable vigente', async () => {
            const res = await modificarCuadrilla.ejecutar(
                { id: cuadrillaId, nombre: 'Cuadrilla Renombrada', versionEsperada: 1 },
                contextoCapataz,
            );

            expect(res.nombre).toBe('Cuadrilla Renombrada');
            expect(res.version).toBe(2);
            expect(repoCuadrillas.guardar).toHaveBeenCalled();
        });

        it('debe permitir modificar el nombre al Administrador (supervisión)', async () => {
            const res = await modificarCuadrilla.ejecutar({ id: cuadrillaId, nombre: 'Nuevo Nombre Admin' }, contextoAdmin);

            expect(res.nombre).toBe('Nuevo Nombre Admin');
        });

        it('debe rechazar con PER_CAPATAZ_NO_RESPONSABLE si otro Capataz intenta modificarla (PER-BR-011)', async () => {
            await expect(
                modificarCuadrilla.ejecutar({ id: cuadrillaId, nombre: 'Nombre Ilegítimo' }, contextoOtroCapataz),
            ).rejects.toThrow(ErrorCapatazNoResponsable);
        });

        it('debe rechazar si la versión esperada no coincide (concurrencia optimista)', async () => {
            await expect(
                modificarCuadrilla.ejecutar({ id: cuadrillaId, nombre: 'Test', versionEsperada: 99 }, contextoCapataz),
            ).rejects.toThrow(ErrorVersionConflicto);
        });

        it('debe rechazar si la cuadrilla no existe', async () => {
            repoCuadrillas.buscarPorId.mockResolvedValue(null);
            const idInexistente = '018f2d5c-9c76-7889-b88d-71b34fa36599';
            await expect(modificarCuadrilla.ejecutar({ id: idInexistente, nombre: 'Test' }, contextoCapataz)).rejects.toThrow(
                ErrorCuadrillaNoEncontrada,
            );
        });
    });

    describe('InactivarCuadrillaCasoDeUso', () => {
        it('debe inactivar la Cuadrilla e incrementar versión', async () => {
            const res = await inactivarCuadrilla.ejecutar({ id: cuadrillaId, versionEsperada: 1 }, contextoCapataz);
            expect(res.estado).toBe(EstadoCuadrilla.INACTIVA);
            expect(res.version).toBe(2);
            expect(repoCuadrillas.guardar).toHaveBeenCalled();
        });

        it('debe rechazar con ErrorTransicionCuadrillaInvalida si ya está INACTIVA', async () => {
            cuadrillaActiva.inactivar(new FechaHoraUtc('2026-02-01T10:00:00.000Z'));
            await expect(inactivarCuadrilla.ejecutar({ id: cuadrillaId }, contextoCapataz)).rejects.toThrow(
                ErrorTransicionCuadrillaInvalida,
            );
        });
    });

    describe('ReactivarCuadrillaCasoDeUso', () => {
        it('debe reactivar una Cuadrilla INACTIVA', async () => {
            cuadrillaActiva.inactivar(new FechaHoraUtc('2026-02-01T10:00:00.000Z'));

            const res = await reactivarCuadrilla.ejecutar({ id: cuadrillaId, versionEsperada: 2 }, contextoCapataz);
            expect(res.estado).toBe(EstadoCuadrilla.ACTIVA);
            expect(res.version).toBe(3);
            expect(repoCuadrillas.guardar).toHaveBeenCalled();
        });

        it('debe rechazar con ErrorTransicionCuadrillaInvalida si ya está ACTIVA', async () => {
            await expect(reactivarCuadrilla.ejecutar({ id: cuadrillaId }, contextoCapataz)).rejects.toThrow(
                ErrorTransicionCuadrillaInvalida,
            );
        });

        it('debe rechazar si el actor no tiene permiso PER-UC-005', async () => {
            const contextoSinPermiso: ContextoSolicitud = {
                solicitudId: 'sol-4',
                actorId: 'usr-4',
                roles: [],
                permisos: [],
                empresaId,
            };

            await expect(reactivarCuadrilla.ejecutar({ id: cuadrillaId }, contextoSinPermiso)).rejects.toThrow(
                ErrorAccesoDenegado,
            );
        });
    });
});
