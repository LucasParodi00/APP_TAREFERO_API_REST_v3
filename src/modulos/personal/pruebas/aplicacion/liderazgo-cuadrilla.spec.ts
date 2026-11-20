/* eslint-disable @typescript-eslint/unbound-method */
import { IdentificadorUuid, FechaCivil, FechaHoraUtc } from '../../../../comun/dominio';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { CodigoCuadrilla, NombreCuadrilla } from '../../dominio/objetos-valor';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { Cuadrilla } from '../../dominio/agregados/cuadrilla';
import { DesignarLiderCuadrillaCasoDeUso } from '../../aplicacion/comandos/designar-lider-cuadrilla.caso-de-uso';
import { RetirarLiderCuadrillaCasoDeUso } from '../../aplicacion/comandos/retirar-lider-cuadrilla.caso-de-uso';
import { ErrorCapatazNoResponsable, ErrorLiderInvalido, ErrorTransicionCuadrillaInvalida } from '../../dominio/errores';

describe('T07 — Aplicación: Designar y Retirar Líder de Cuadrilla (PER-UC-005, PER-BR-014)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const creadorId = '018f2d5c-9c76-7889-b88d-71b34fa365bb';
    const otroCapatazId = '018f2d5c-9c76-7889-b88d-71b34fa365bc';
    const cuadrillaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';
    const empleadoIntegranteId = '018f2d5c-9c76-7889-b88d-71b34fa365c1';
    const empleadoNoIntegranteId = '018f2d5c-9c76-7889-b88d-71b34fa365c2';

    let repoCuadrillas: jest.Mocked<RepositorioCuadrillas>;
    let cuadrilla: Cuadrilla;
    let designarLider: DesignarLiderCuadrillaCasoDeUso;
    let retirarLider: RetirarLiderCuadrillaCasoDeUso;

    const contextoCreador: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-1',
        empleadoId: creadorId,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-005'],
    };

    const contextoOtroCapataz: ContextoSolicitud = {
        solicitudId: 'sol-2',
        actorId: 'usr-2',
        empleadoId: otroCapatazId,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-005'],
    };

    beforeEach(() => {
        cuadrilla = Cuadrilla.crearNueva({
            id: new IdentificadorUuid(cuadrillaId),
            empresaId: new IdentificadorUuid(empresaId),
            codigo: CodigoCuadrilla.crear('A01'),
            nombre: NombreCuadrilla.crear('Cuadrilla Norte'),
            creadorEmpleadoId: new IdentificadorUuid(creadorId),
            ahora: new FechaHoraUtc('2025-01-01T08:00:00Z'),
        });

        // Incorporamos al empleado como integrante
        cuadrilla.incorporarIntegrante(new IdentificadorUuid(empleadoIntegranteId), new FechaCivil('2025-01-01'));

        repoCuadrillas = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(cuadrilla),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            obtenerUltimoOrdinal: jest.fn().mockResolvedValue(1),
        };

        designarLider = new DesignarLiderCuadrillaCasoDeUso(repoCuadrillas);
        retirarLider = new RetirarLiderCuadrillaCasoDeUso(repoCuadrillas);
    });

    describe('Designar líder (PER-BR-014)', () => {
        it('debe designar como líder a un integrante vigente de la cuadrilla', async () => {
            const resultado = await designarLider.ejecutar(
                {
                    cuadrillaId: cuadrilla.id.valor,
                    empleadoId: empleadoIntegranteId,
                    fechaInicio: '2025-01-05',
                },
                contextoCreador,
            );

            expect(resultado.liderActualId).toBe(empleadoIntegranteId);
            expect(cuadrilla.liderVigente()?.empleadoId.valor).toBe(empleadoIntegranteId);
            expect(repoCuadrillas.guardar).toHaveBeenCalled();
        });

        it('debe rechazar la designación si el empleado no es integrante vigente (PER-BR-014)', async () => {
            await expect(
                designarLider.ejecutar(
                    {
                        cuadrillaId: cuadrilla.id.valor,
                        empleadoId: empleadoNoIntegranteId,
                        fechaInicio: '2025-01-05',
                    },
                    contextoCreador,
                ),
            ).rejects.toThrow(ErrorLiderInvalido);
        });

        it('debe rechazar la designación si la cuadrilla está INACTIVA', async () => {
            cuadrilla.inactivar(new FechaHoraUtc('2025-01-02T00:00:00Z'));

            await expect(
                designarLider.ejecutar(
                    {
                        cuadrillaId: cuadrilla.id.valor,
                        empleadoId: empleadoIntegranteId,
                        fechaInicio: '2025-01-05',
                    },
                    contextoCreador,
                ),
            ).rejects.toThrow(ErrorTransicionCuadrillaInvalida);
        });

        it('debe rechazar si otro Capataz intenta operar (PER-BR-011)', async () => {
            await expect(
                designarLider.ejecutar(
                    {
                        cuadrillaId: cuadrilla.id.valor,
                        empleadoId: empleadoIntegranteId,
                        fechaInicio: '2025-01-05',
                    },
                    contextoOtroCapataz,
                ),
            ).rejects.toThrow(ErrorCapatazNoResponsable);
        });
    });

    describe('Retirar líder (PER-BR-014)', () => {
        beforeEach(() => {
            cuadrilla.designarLider(new IdentificadorUuid(empleadoIntegranteId), new FechaCivil('2025-01-01'));
        });

        it('debe cerrar el período de liderazgo dejando la cuadrilla sin líder vigente', async () => {
            const resultado = await retirarLider.ejecutar(
                {
                    cuadrillaId: cuadrilla.id.valor,
                    fechaFin: '2025-01-10',
                },
                contextoCreador,
            );

            expect(resultado.liderActualId).toBeUndefined();
            expect(cuadrilla.liderVigente()).toBeNull();
            expect(repoCuadrillas.guardar).toHaveBeenCalled();
        });

        it('debe rechazar el retiro de líder si otro Capataz intenta operar (PER-BR-011)', async () => {
            await expect(
                retirarLider.ejecutar(
                    {
                        cuadrillaId: cuadrilla.id.valor,
                        fechaFin: '2025-01-10',
                    },
                    contextoOtroCapataz,
                ),
            ).rejects.toThrow(ErrorCapatazNoResponsable);
        });
    });
});
