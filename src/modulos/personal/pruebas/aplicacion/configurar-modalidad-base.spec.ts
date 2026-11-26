/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { Dinero, IdentificadorUuid } from '../../../../comun/dominio';
import { ModalidadRemuneracion } from '../../dominio/enumeraciones';
import { ConfiguracionRemuneracion } from '../../dominio/agregados';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import { ConfigurarModalidadBaseCasoDeUso } from '../../aplicacion/comandos/configurar-modalidad-base.caso-de-uso';
import { ErrorEmpleadoNoEncontrado, ErrorModalidadRemuneracionInvalida } from '../../dominio/errores';

describe('T06 — Aplicación: ConfigurarModalidadBaseCasoDeUso (PER-UC-011)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';
    const empleadoId = '018f2d5c-9c76-7889-b88d-71b34fa36502';
    const actorId = 'usr-admin-1';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId,
        roles: ['ADMINISTRADOR'],
        permisos: ['PER-UC-011'],
        empresaId,
    };

    let repoRemuneraciones: jest.Mocked<RepositorioRemuneraciones>;
    let repoEmpleados: jest.Mocked<RepositorioEmpleados>;
    let generadorId: { generar: jest.Mock };
    let casoDeUso: ConfigurarModalidadBaseCasoDeUso;

    beforeEach(() => {
        repoRemuneraciones = {
            guardarConfiguracion: jest.fn().mockResolvedValue(undefined),
            buscarConfiguracionPorEmpleado: jest.fn().mockResolvedValue(null),
            guardarTarifa: jest.fn().mockResolvedValue(undefined),
            buscarTarifaPorId: jest.fn().mockResolvedValue(null),
            listarTarifasActivas: jest.fn().mockResolvedValue([]),
        };

        repoEmpleados = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest
                .fn()
                .mockResolvedValue({ id: new IdentificadorUuid(empleadoId), empresaId: new IdentificadorUuid(empresaId) } as any),
            buscarPorDocumento: jest.fn().mockResolvedValue(null),
            contarActivos: jest.fn().mockResolvedValue(1),
        };

        generadorId = {
            generar: jest.fn().mockReturnValue(randomUUID()),
        };

        casoDeUso = new ConfigurarModalidadBaseCasoDeUso(repoRemuneraciones, repoEmpleados, generadorId);
    });

    it('@PER-UC-011: debe crear una configuración de modalidad y monto base cuando no existía previa', async () => {
        const resultado = await casoDeUso.ejecutar(
            {
                empleadoId,
                modalidad: ModalidadRemuneracion.MENSUAL,
                montoBase: { monto: '450000.00', moneda: 'ARS' },
            },
            contextoAdmin,
        );

        expect(resultado.empleadoId).toBe(empleadoId);
        expect(resultado.modalidad).toBe(ModalidadRemuneracion.MENSUAL);
        expect(resultado.montoBase).toEqual({ monto: '450000.00', moneda: 'ARS' });
        expect(repoRemuneraciones.guardarConfiguracion).toHaveBeenCalledTimes(1);
    });

    it('@PER-UC-011: debe actualizar la configuración existente cuando ya existía previa', async () => {
        const configExistente = ConfiguracionRemuneracion.crear({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            empleadoId: new IdentificadorUuid(empleadoId),
            modalidad: ModalidadRemuneracion.JORNAL,
            montoBase: new Dinero('20000.00', 'ARS'),
        });
        repoRemuneraciones.buscarConfiguracionPorEmpleado.mockResolvedValue(configExistente);

        const resultado = await casoDeUso.ejecutar(
            {
                empleadoId,
                modalidad: ModalidadRemuneracion.POR_HORA,
                montoBase: { monto: '3200.00', moneda: 'ARS' },
            },
            contextoAdmin,
        );

        expect(resultado.modalidad).toBe(ModalidadRemuneracion.POR_HORA);
        expect(resultado.montoBase).toEqual({ monto: '3200.00', moneda: 'ARS' });
        expect(repoRemuneraciones.guardarConfiguracion).toHaveBeenCalledTimes(1);
    });

    it('debe lanzar ErrorEmpleadoNoEncontrado si el empleado no existe', async () => {
        repoEmpleados.buscarPorId.mockResolvedValue(null);

        await expect(
            casoDeUso.ejecutar(
                {
                    empleadoId,
                    modalidad: ModalidadRemuneracion.POR_PRODUCCION,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorEmpleadoNoEncontrado);
    });

    it('debe lanzar ErrorModalidadRemuneracionInvalida si falta monto base en modalidad MENSUAL', async () => {
        await expect(
            casoDeUso.ejecutar(
                {
                    empleadoId,
                    modalidad: ModalidadRemuneracion.MENSUAL,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorModalidadRemuneracionInvalida);
    });
});
