/* eslint-disable @typescript-eslint/unbound-method */
import { Response } from 'express';
import { randomUUID } from 'crypto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ModalidadRemuneracion, ResultadoAsistencia } from '../../dominio/enumeraciones';
import {
    RegistrarAsistenciaCasoDeUso,
    ConfirmarAsistenciaCasoDeUso,
    CorregirAsistenciaCasoDeUso,
    ConfigurarModalidadBaseCasoDeUso,
    ConfigurarTarifaVariableCasoDeUso,
    CalcularDevengoBrutoCasoDeUso,
    RecalcularDevengoBrutoCasoDeUso,
} from '../../aplicacion/comandos';
import { ConsultarInformacionPropiaCasoDeUso, ResolverContextoPersonalCasoDeUso } from '../../aplicacion/consultas';
import { ConsultaAsistenciasPuerto } from '../../aplicacion/puertos/consulta-asistencias.puerto';
import { ConsultaRemuneracionesPuerto } from '../../aplicacion/puertos/consulta-remuneraciones.puerto';
import { ConsultaDevengosPuerto } from '../../aplicacion/puertos/consulta-devengos.puerto';
import {
    ControladorAsistencias,
    ControladorRemuneraciones,
    ControladorDevengos,
    ControladorPersonalContextoYPropio,
} from '../../presentacion/controladores';

describe('T16 — Presentación: Controladores HTTP de Asistencias, Remuneraciones y Devengos', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empleadoId = randomUUID();
    const asistenciaId = randomUUID();
    const devengoId = randomUUID();

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-1',
        roles: ['ADMINISTRADOR'],
        permisos: ['PER-UC-008', 'PER-UC-009', 'PER-UC-010', 'PER-UC-011', 'PER-UC-012', 'PER-UC-013', 'PER-UC-014'],
        empresaId,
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

    describe('ControladorAsistencias', () => {
        let registrarCasoDeUso: jest.Mocked<RegistrarAsistenciaCasoDeUso>;
        let confirmarCasoDeUso: jest.Mocked<ConfirmarAsistenciaCasoDeUso>;
        let corregirCasoDeUso: jest.Mocked<CorregirAsistenciaCasoDeUso>;
        let consultaAsistencias: jest.Mocked<ConsultaAsistenciasPuerto>;
        let controlador: ControladorAsistencias;

        beforeEach(() => {
            registrarCasoDeUso = {
                ejecutar: jest.fn().mockResolvedValue({ id: asistenciaId, estado: 'BORRADOR' }),
            } as unknown as jest.Mocked<RegistrarAsistenciaCasoDeUso>;
            confirmarCasoDeUso = {
                ejecutar: jest.fn().mockResolvedValue({ id: asistenciaId, estado: 'CONFIRMADA' }),
            } as unknown as jest.Mocked<ConfirmarAsistenciaCasoDeUso>;
            corregirCasoDeUso = {
                ejecutar: jest.fn().mockResolvedValue({ id: asistenciaId, estado: 'CONFIRMADA' }),
            } as unknown as jest.Mocked<CorregirAsistenciaCasoDeUso>;
            consultaAsistencias = {
                listar: jest.fn().mockResolvedValue([]),
                obtenerPorId: jest.fn().mockResolvedValue(null),
                obtenerPorEmpleadoYFecha: jest.fn().mockResolvedValue(null),
                obtenerHistorial: jest.fn().mockResolvedValue([]),
            };

            controlador = new ControladorAsistencias(
                registrarCasoDeUso,
                confirmarCasoDeUso,
                corregirCasoDeUso,
                consultaAsistencias,
            );
        });

        it('POST /asistencias debe registrar asistencia', async () => {
            const dto = {
                empleadoId,
                fecha: '2025-05-10',
                resultado: ResultadoAsistencia.PRESENTE,
            };

            const res = await controlador.registrar(dto, contexto, resMock, 'key-1');
            expect(res.id).toBe(asistenciaId);
            expect(registrarCasoDeUso.ejecutar).toHaveBeenCalledWith({ ...dto, claveIdempotencia: 'key-1' }, contexto);
        });

        it('PATCH /asistencias/:id/confirmar debe confirmar asistencia', async () => {
            const res = await controlador.confirmar(asistenciaId, contexto, resMock);
            expect(res.estado).toBe('CONFIRMADA');
            expect(confirmarCasoDeUso.ejecutar).toHaveBeenCalledWith({ asistenciaId, claveIdempotencia: undefined }, contexto);
        });
    });

    describe('ControladorRemuneraciones', () => {
        let configurarModalidadBaseCasoDeUso: jest.Mocked<ConfigurarModalidadBaseCasoDeUso>;
        let configurarTarifaVariableCasoDeUso: jest.Mocked<ConfigurarTarifaVariableCasoDeUso>;
        let consultaRemuneraciones: jest.Mocked<ConsultaRemuneracionesPuerto>;
        let controlador: ControladorRemuneraciones;

        beforeEach(() => {
            configurarModalidadBaseCasoDeUso = {
                ejecutar: jest.fn().mockResolvedValue({ empleadoId, modalidad: 'POR_HORA' }),
            } as unknown as jest.Mocked<ConfigurarModalidadBaseCasoDeUso>;
            configurarTarifaVariableCasoDeUso = {
                ejecutar: jest.fn().mockResolvedValue({ id: 'tar-1', activo: true }),
            } as unknown as jest.Mocked<ConfigurarTarifaVariableCasoDeUso>;
            consultaRemuneraciones = {
                obtenerConfiguracionEmpleado: jest.fn().mockResolvedValue(null),
                listarTarifas: jest.fn().mockResolvedValue([]),
                obtenerTarifaPorId: jest.fn().mockResolvedValue(null),
            };

            controlador = new ControladorRemuneraciones(
                configurarModalidadBaseCasoDeUso,
                configurarTarifaVariableCasoDeUso,
                consultaRemuneraciones,
            );
        });

        it('PUT /remuneraciones/empleados/:empleadoId/base debe configurar modalidad base', async () => {
            const dto = {
                modalidad: ModalidadRemuneracion.POR_HORA,
                montoBase: { monto: '3500.00', moneda: 'ARS' },
            };

            const res = await controlador.configurarModalidadBase(empleadoId, dto, contexto, resMock);
            expect(res.modalidad).toBe('POR_HORA');
            expect(configurarModalidadBaseCasoDeUso.ejecutar).toHaveBeenCalled();
        });
    });

    describe('ControladorDevengos', () => {
        let calcularDevengoBrutoCasoDeUso: jest.Mocked<CalcularDevengoBrutoCasoDeUso>;
        let recalcularDevengoBrutoCasoDeUso: jest.Mocked<RecalcularDevengoBrutoCasoDeUso>;
        let consultaDevengos: jest.Mocked<ConsultaDevengosPuerto>;
        let controlador: ControladorDevengos;

        beforeEach(() => {
            calcularDevengoBrutoCasoDeUso = {
                ejecutar: jest.fn().mockResolvedValue({ id: devengoId, periodo: '2025-05' }),
            } as unknown as jest.Mocked<CalcularDevengoBrutoCasoDeUso>;
            recalcularDevengoBrutoCasoDeUso = {
                ejecutar: jest.fn().mockResolvedValue({ id: devengoId, periodo: '2025-05' }),
            } as unknown as jest.Mocked<RecalcularDevengoBrutoCasoDeUso>;
            consultaDevengos = {
                listarPorEmpleado: jest.fn().mockResolvedValue([]),
                obtenerPorId: jest.fn().mockResolvedValue(null),
                obtenerPorEmpleadoYPeriodo: jest.fn().mockResolvedValue(null),
            };

            controlador = new ControladorDevengos(
                calcularDevengoBrutoCasoDeUso,
                recalcularDevengoBrutoCasoDeUso,
                consultaDevengos,
            );
        });

        it('POST /devengos/empleados/:empleadoId/calcular debe calcular devengo', async () => {
            const dto = { periodo: '2025-05' };
            const res = await controlador.calcular(empleadoId, dto, contexto, resMock);
            expect(res.periodo).toBe('2025-05');
            expect(calcularDevengoBrutoCasoDeUso.ejecutar).toHaveBeenCalledWith(
                { empleadoId, periodo: '2025-05', claveIdempotencia: undefined },
                contexto,
            );
        });
    });

    describe('ControladorPersonalContextoYPropio', () => {
        let consultarInformacionPropiaCasoDeUso: jest.Mocked<ConsultarInformacionPropiaCasoDeUso>;
        let resolverContextoPersonalCasoDeUso: jest.Mocked<ResolverContextoPersonalCasoDeUso>;
        let controlador: ControladorPersonalContextoYPropio;

        beforeEach(() => {
            consultarInformacionPropiaCasoDeUso = {
                ejecutar: jest.fn().mockResolvedValue({ empleado: { id: empleadoId } }),
            } as unknown as jest.Mocked<ConsultarInformacionPropiaCasoDeUso>;
            resolverContextoPersonalCasoDeUso = {
                ejecutar: jest.fn().mockResolvedValue({ empleadoId, estado: 'ACTIVO' }),
            } as unknown as jest.Mocked<ResolverContextoPersonalCasoDeUso>;

            controlador = new ControladorPersonalContextoYPropio(
                consultarInformacionPropiaCasoDeUso,
                resolverContextoPersonalCasoDeUso,
            );
        });

        it('GET /personal/mi-informacion debe devolver info propia', async () => {
            const res = await controlador.consultarInformacionPropia(contexto);
            expect(res.empleado.id).toBe(empleadoId);
            expect(consultarInformacionPropiaCasoDeUso.ejecutar).toHaveBeenCalledWith(contexto);
        });

        it('GET /personal/empleados/:empleadoId/contexto debe resolver contexto operativo', async () => {
            const res = await controlador.resolverContexto(empleadoId, contexto);
            expect(res.empleadoId).toBe(empleadoId);
            expect(resolverContextoPersonalCasoDeUso.ejecutar).toHaveBeenCalledWith({ empleadoId }, contexto);
        });
    });
});
