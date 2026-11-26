/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { Dinero, FechaCivil, FechaHoraUtc, IdentificadorUuid } from '../../../../comun/dominio';
import { ModalidadRemuneracion, ResultadoAsistencia } from '../../dominio/enumeraciones';
import { Asistencia, ConfiguracionRemuneracion } from '../../dominio/agregados';
import { IntervaloAsistencia } from '../../dominio/entidades';
import { IntervaloHorario } from '../../dominio/objetos-valor';
import { RepositorioAsistencias } from '../../dominio/repositorios/repositorio-asistencias';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { CorregirAsistenciaCasoDeUso } from '../../aplicacion/comandos/corregir-asistencia.caso-de-uso';
import { ErrorAsistenciaNoEncontrada, ErrorMotivoCorreccionRequerido } from '../../dominio/errores';

describe('T08 — Aplicación: CorregirAsistenciaCasoDeUso (PER-UC-009)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';
    const empleadoId = '018f2d5c-9c76-7889-b88d-71b34fa36502';
    const asistenciaId = '018f2d5c-9c76-7889-b88d-71b34fa36503';
    const actorId = 'usr-admin-1';

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId,
        roles: ['ADMINISTRADOR'],
        permisos: ['PER-UC-009'],
        empresaId,
    };

    let repoAsistencias: jest.Mocked<RepositorioAsistencias>;
    let repoRemuneraciones: jest.Mocked<RepositorioRemuneraciones>;
    let reloj: Reloj;
    let casoDeUso: CorregirAsistenciaCasoDeUso;

    let asistenciaConfirmada: Asistencia;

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

        reloj = {
            ahora: () => new Date('2025-05-11T10:00:00.000Z'),
        };

        asistenciaConfirmada = Asistencia.crearBorrador({
            id: new IdentificadorUuid(asistenciaId),
            empresaId: new IdentificadorUuid(empresaId),
            empleadoId: new IdentificadorUuid(empleadoId),
            fecha: new FechaCivil('2025-05-10'),
            resultado: ResultadoAsistencia.PRESENTE,
        });
        asistenciaConfirmada.agregarIntervalo(IntervaloAsistencia.crear(IntervaloHorario.crear('08:00', '12:00')));
        asistenciaConfirmada.confirmar('usr-capataz-1', new FechaHoraUtc('2025-05-10T18:00:00Z'), ModalidadRemuneracion.POR_HORA);

        casoDeUso = new CorregirAsistenciaCasoDeUso(repoAsistencias, repoRemuneraciones, reloj);
    });

    it('@PER-UC-009: debe corregir asistencia generando versión 2 con motivo', async () => {
        repoAsistencias.buscarPorId.mockResolvedValue(asistenciaConfirmada);

        const configPorHora = ConfiguracionRemuneracion.crear({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            empleadoId: new IdentificadorUuid(empleadoId),
            modalidad: ModalidadRemuneracion.POR_HORA,
            montoBase: new Dinero('3500.00', 'ARS'),
        });
        repoRemuneraciones.buscarConfiguracionPorEmpleado.mockResolvedValue(configPorHora);

        const res = await casoDeUso.ejecutar(
            {
                asistenciaId,
                nuevoResultado: ResultadoAsistencia.PRESENTE,
                nuevosIntervalos: [
                    { ingreso: '08:00', egreso: '12:00' },
                    { ingreso: '13:00', egreso: '17:00' },
                ],
                motivo: 'Se omitió registrar la jornada vespertina en la cosecha',
            },
            contexto,
        );

        expect(res.horasTotales).toBe(8);
        expect(res.versiones).toHaveLength(2);
        expect(res.versiones[1].numeroVersion).toBe(2);
        expect(res.versiones[1].motivoCorreccion).toBe('Se omitió registrar la jornada vespertina en la cosecha');
        expect(repoAsistencias.guardar).toHaveBeenCalledTimes(1);
    });

    it('debe rechazar corrección sin motivo (PER-BR-020)', async () => {
        repoAsistencias.buscarPorId.mockResolvedValue(asistenciaConfirmada);

        await expect(
            casoDeUso.ejecutar(
                {
                    asistenciaId,
                    nuevoResultado: ResultadoAsistencia.AUSENTE,
                    nuevosIntervalos: [],
                    motivo: '   ',
                },
                contexto,
            ),
        ).rejects.toThrow(ErrorMotivoCorreccionRequerido);
    });

    it('debe lanzar ErrorAsistenciaNoEncontrada si la asistencia no existe', async () => {
        repoAsistencias.buscarPorId.mockResolvedValue(null);

        await expect(
            casoDeUso.ejecutar(
                {
                    asistenciaId,
                    nuevoResultado: ResultadoAsistencia.PRESENTE,
                    nuevosIntervalos: [{ ingreso: '08:00', egreso: '16:00' }],
                    motivo: 'Corrección horaria',
                },
                contexto,
            ),
        ).rejects.toThrow(ErrorAsistenciaNoEncontrada);
    });
});
