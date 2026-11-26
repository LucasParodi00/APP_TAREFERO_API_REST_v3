/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { Dinero, FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { ModalidadRemuneracion, ResultadoAsistencia } from '../../dominio/enumeraciones';
import { Asistencia, ConfiguracionRemuneracion } from '../../dominio/agregados';
import { RepositorioAsistencias } from '../../dominio/repositorios/repositorio-asistencias';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import { RegistrarAsistenciaCasoDeUso } from '../../aplicacion/comandos/registrar-asistencia.caso-de-uso';
import { ConfirmarAsistenciaCasoDeUso } from '../../aplicacion/comandos/confirmar-asistencia.caso-de-uso';
import { ErrorAsistenciaDuplicada, ErrorFechaAsistenciaFutura, ErrorIntervalosObligatoriosPorHora } from '../../dominio/errores';

describe('T07 — Aplicación: RegistrarAsistenciaCasoDeUso y ConfirmarAsistenciaCasoDeUso (PER-UC-008)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';
    const empleadoId = '018f2d5c-9c76-7889-b88d-71b34fa36502';
    const actorId = 'usr-capataz-1';

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-008'],
        empresaId,
    };

    let repoAsistencias: jest.Mocked<RepositorioAsistencias>;
    let repoRemuneraciones: jest.Mocked<RepositorioRemuneraciones>;
    let repoEmpleados: jest.Mocked<RepositorioEmpleados>;
    let generadorId: { generar: jest.Mock };
    let reloj: Reloj;

    let registrarCasoDeUso: RegistrarAsistenciaCasoDeUso;
    let confirmarCasoDeUso: ConfirmarAsistenciaCasoDeUso;

    beforeEach(() => {
        repoAsistencias = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
            buscarPorEmpleadoYFecha: jest.fn().mockResolvedValue(null),
        };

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

        reloj = {
            ahora: () => new Date('2025-05-10T18:00:00.000Z'),
        };

        registrarCasoDeUso = new RegistrarAsistenciaCasoDeUso(
            repoAsistencias,
            repoRemuneraciones,
            repoEmpleados,
            generadorId,
            reloj,
        );

        confirmarCasoDeUso = new ConfirmarAsistenciaCasoDeUso(repoAsistencias, repoRemuneraciones, reloj);
    });

    it('@PER-UC-008: debe registrar asistencia en borrador con intervalos sin superposición', async () => {
        const res = await registrarCasoDeUso.ejecutar(
            {
                empleadoId,
                fecha: '2025-05-10',
                resultado: ResultadoAsistencia.PRESENTE,
                intervalos: [
                    { ingreso: '07:00', egreso: '11:00' },
                    { ingreso: '12:00', egreso: '16:00' },
                ],
                confirmar: false,
            },
            contexto,
        );

        expect(res.id).toBeDefined();
        expect(res.estado).toBe('BORRADOR');
        expect(res.resultado).toBe('PRESENTE');
        expect(res.horasTotales).toBe(8);
        expect(res.intervalos).toHaveLength(2);
        expect(repoAsistencias.guardar).toHaveBeenCalledTimes(1);
    });

    it('debe registrar y confirmar directamente generando la versión 1', async () => {
        const res = await registrarCasoDeUso.ejecutar(
            {
                empleadoId,
                fecha: '2025-05-10',
                resultado: ResultadoAsistencia.PRESENTE,
                intervalos: [{ ingreso: '08:00', egreso: '16:00' }],
                confirmar: true,
            },
            contexto,
        );

        expect(res.estado).toBe('CONFIRMADA');
        expect(res.versiones).toHaveLength(1);
        expect(res.versiones[0].numeroVersion).toBe(1);
    });

    it('debe rechazar asistencia con fecha futura (PER-BR-015)', async () => {
        await expect(
            registrarCasoDeUso.ejecutar(
                {
                    empleadoId,
                    fecha: '2025-05-15',
                    resultado: ResultadoAsistencia.PRESENTE,
                },
                contexto,
            ),
        ).rejects.toThrow(ErrorFechaAsistenciaFutura);
    });

    it('debe rechazar registro duplicado para el mismo empleado y fecha (PER-BR-015)', async () => {
        const existente = Asistencia.crearBorrador({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            empleadoId: new IdentificadorUuid(empleadoId),
            fecha: new FechaCivil('2025-05-10'),
            resultado: ResultadoAsistencia.PRESENTE,
        });
        repoAsistencias.buscarPorEmpleadoYFecha.mockResolvedValue(existente);

        await expect(
            registrarCasoDeUso.ejecutar(
                {
                    empleadoId,
                    fecha: '2025-05-10',
                    resultado: ResultadoAsistencia.PRESENTE,
                },
                contexto,
            ),
        ).rejects.toThrow(ErrorAsistenciaDuplicada);
    });

    it('debe confirmar asistencia pendiente y exigir intervalos si la modalidad es POR_HORA', async () => {
        const idAsistencia = randomUUID();
        const configPorHora = ConfiguracionRemuneracion.crear({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            empleadoId: new IdentificadorUuid(empleadoId),
            modalidad: ModalidadRemuneracion.POR_HORA,
            montoBase: new Dinero('3500.00', 'ARS'),
        });
        repoRemuneraciones.buscarConfiguracionPorEmpleado.mockResolvedValue(configPorHora);

        // Creamos borrador sin intervalos
        const borradorSinIntervalos = Asistencia.crearBorrador({
            id: new IdentificadorUuid(idAsistencia),
            empresaId: new IdentificadorUuid(empresaId),
            empleadoId: new IdentificadorUuid(empleadoId),
            fecha: new FechaCivil('2025-05-10'),
            resultado: ResultadoAsistencia.PRESENTE,
        });
        repoAsistencias.buscarPorId.mockResolvedValue(borradorSinIntervalos);

        await expect(confirmarCasoDeUso.ejecutar({ asistenciaId: idAsistencia }, contexto)).rejects.toThrow(
            ErrorIntervalosObligatoriosPorHora,
        );
    });
});
