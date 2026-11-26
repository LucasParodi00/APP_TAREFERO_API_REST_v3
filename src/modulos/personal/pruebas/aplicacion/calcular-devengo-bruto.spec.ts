/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { Dinero, FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { ModalidadRemuneracion, TipoComponenteDevengo } from '../../dominio/enumeraciones';
import { ConfiguracionRemuneracion, TarifaRemuneracion } from '../../dominio/agregados';
import { VigenciaTarifa } from '../../dominio/objetos-valor';
import { RepositorioDevengos } from '../../dominio/repositorios/repositorio-devengos';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { ConsultaAsistenciasPuerto } from '../../aplicacion/puertos/consulta-asistencias.puerto';
import { ServicioHechosLaboresPuerto } from '../../aplicacion/puertos/servicio-hechos-labores.puerto';
import { ServicioHechosCosechasPuerto } from '../../aplicacion/puertos/servicio-hechos-cosechas.puerto';
import { CalcularDevengoBrutoCasoDeUso } from '../../aplicacion/comandos/calcular-devengo-bruto.caso-de-uso';
import { ErrorConfiguracionRemuneracionNoEncontrada } from '../../dominio/errores';

describe('T11 — Aplicación: CalcularDevengoBrutoCasoDeUso (PER-UC-014)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';
    const empleadoId = '018f2d5c-9c76-7889-b88d-71b34fa36502';
    const periodo = '2025-05';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-admin-1',
        roles: ['ADMINISTRADOR'],
        permisos: ['PER-UC-014'],
        empresaId,
    };

    let repoDevengos: jest.Mocked<RepositorioDevengos>;
    let repoRemuneraciones: jest.Mocked<RepositorioRemuneraciones>;
    let consultaAsistencias: jest.Mocked<ConsultaAsistenciasPuerto>;
    let servicioLabores: jest.Mocked<ServicioHechosLaboresPuerto>;
    let servicioCosechas: jest.Mocked<ServicioHechosCosechasPuerto>;
    let generadorId: { generar: jest.Mock };
    let reloj: Reloj;
    let casoDeUso: CalcularDevengoBrutoCasoDeUso;

    beforeEach(() => {
        repoDevengos = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
            buscarPorEmpleadoYPeriodo: jest.fn().mockResolvedValue(null),
            listarPorEmpleado: jest.fn().mockResolvedValue([]),
        };

        repoRemuneraciones = {
            guardarConfiguracion: jest.fn().mockResolvedValue(undefined),
            buscarConfiguracionPorEmpleado: jest.fn().mockResolvedValue(null),
            guardarTarifa: jest.fn().mockResolvedValue(undefined),
            buscarTarifaPorId: jest.fn().mockResolvedValue(null),
            listarTarifasActivas: jest.fn().mockResolvedValue([]),
        };

        consultaAsistencias = {
            listar: jest.fn().mockResolvedValue([]),
            obtenerPorId: jest.fn().mockResolvedValue(null),
            obtenerPorEmpleadoYFecha: jest.fn().mockResolvedValue(null),
            obtenerHistorial: jest.fn().mockResolvedValue([]),
        };

        servicioLabores = {
            obtenerHechosLaboresPorEmpleadoYPeriodo: jest.fn().mockResolvedValue([]),
        };

        servicioCosechas = {
            obtenerHechosCosechasPorEmpleadoYPeriodo: jest.fn().mockResolvedValue([]),
        };

        generadorId = {
            generar: jest.fn().mockReturnValue(randomUUID()),
        };

        reloj = {
            ahora: () => new Date('2025-05-31T20:00:00.000Z'),
        };

        casoDeUso = new CalcularDevengoBrutoCasoDeUso(
            repoDevengos,
            repoRemuneraciones,
            consultaAsistencias,
            servicioLabores,
            servicioCosechas,
            generadorId,
            reloj,
        );
    });

    it('@PER-UC-014: debe calcular devengo mensual exacto para empleado mensualizado', async () => {
        const configMensual = ConfiguracionRemuneracion.crear({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            empleadoId: new IdentificadorUuid(empleadoId),
            modalidad: ModalidadRemuneracion.MENSUAL,
            montoBase: new Dinero('600000.00', 'ARS'),
        });
        repoRemuneraciones.buscarConfiguracionPorEmpleado.mockResolvedValue(configMensual);

        const res = await casoDeUso.ejecutar({ empleadoId, periodo }, contextoAdmin);

        expect(res.periodo).toBe('2025-05');
        expect(res.estado).toBe('CONFIRMADO');
        expect(res.totalBruto.monto).toBe('600000.00');
        expect(res.totalBruto.moneda).toBe('ARS');
        expect(res.componentes).toHaveLength(1);
        expect(res.componentes[0].tipo).toBe(TipoComponenteDevengo.MENSUAL);
        expect(repoDevengos.guardar).toHaveBeenCalledTimes(1);
    });

    it('@PER-UC-014: debe calcular devengo por hora sumando intervalos confirmados', async () => {
        const configPorHora = ConfiguracionRemuneracion.crear({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            empleadoId: new IdentificadorUuid(empleadoId),
            modalidad: ModalidadRemuneracion.POR_HORA,
            montoBase: new Dinero('3500.50', 'ARS'),
        });
        repoRemuneraciones.buscarConfiguracionPorEmpleado.mockResolvedValue(configPorHora);

        consultaAsistencias.listar.mockResolvedValue([
            {
                id: 'asist-1',
                empresaId,
                empleadoId,
                fecha: '2025-05-10',
                estado: 'CONFIRMADA',
                resultado: 'PRESENTE',
                horasTotales: 8.5,
                minutosTotales: 510,
                intervalos: [],
                versiones: [],
            },
        ]);

        const res = await casoDeUso.ejecutar({ empleadoId, periodo }, contextoAdmin);

        // 8.5 * 3500.50 = 29754.25
        expect(res.totalBruto.monto).toBe('29754.25');
        expect(res.componentes).toHaveLength(1);
        expect(res.componentes[0].cantidad).toBe(8.5);
    });

    it('@PER-UC-014: debe calcular devengo mixto combinando jornal y cosecha de yerba con redondeo bancario HALF_UP', async () => {
        const configMixta = ConfiguracionRemuneracion.crear({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            empleadoId: new IdentificadorUuid(empleadoId),
            modalidad: ModalidadRemuneracion.MIXTA,
            montoBase: new Dinero('20000.00', 'ARS'), // Jornal base
        });
        repoRemuneraciones.buscarConfiguracionPorEmpleado.mockResolvedValue(configMixta);

        consultaAsistencias.listar.mockResolvedValue([
            {
                id: 'asist-1',
                empresaId,
                empleadoId,
                fecha: '2025-05-10',
                estado: 'CONFIRMADA',
                resultado: 'PRESENTE',
                horasTotales: 8,
                minutosTotales: 480,
                intervalos: [],
                versiones: [],
            },
        ]);

        const tarifaCosecha = TarifaRemuneracion.crear({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            concepto: 'Cosecha Yerba',
            tipoComponente: TipoComponenteDevengo.POR_PRODUCCION,
            valorUnitario: new Dinero('120.55', 'ARS'),
            unidadMedida: 'KG',
            vigencia: VigenciaTarifa.crear(new FechaCivil('2025-01-01')),
        });
        repoRemuneraciones.listarTarifasActivas.mockResolvedValue([tarifaCosecha]);

        servicioCosechas.obtenerHechosCosechasPorEmpleadoYPeriodo.mockResolvedValue([
            {
                idHecho: 'pesada-1',
                versionHecho: 1,
                variedad: 'Yerba Mate',
                kilosNetos: 325.25,
                fecha: '2025-05-10',
            },
        ]);

        const res = await casoDeUso.ejecutar({ empleadoId, periodo }, contextoAdmin);

        // Comp 1 (Jornal): 1 * 20000.00 = 20000.00
        // Comp 2 (Cosecha): 325.25 * 120.55 = 39208.8875 -> HALF_UP -> 39208.89
        // Total = 59208.89
        expect(res.totalBruto.monto).toBe('59208.89');
        expect(res.componentes).toHaveLength(2);
    });

    it('debe lanzar ErrorConfiguracionRemuneracionNoEncontrada si el empleado no tiene remuneración configurada', async () => {
        repoRemuneraciones.buscarConfiguracionPorEmpleado.mockResolvedValue(null);

        await expect(casoDeUso.ejecutar({ empleadoId, periodo }, contextoAdmin)).rejects.toThrow(
            ErrorConfiguracionRemuneracionNoEncontrada,
        );
    });
});
