import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { Dinero, FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { ModalidadRemuneracion, TipoComponenteDevengo } from '../../dominio/enumeraciones';
import { ConfiguracionRemuneracion, DevengoBruto } from '../../dominio/agregados';
import { ComponenteDevengo } from '../../dominio/entidades';
import { OrigenVersionado } from '../../dominio/objetos-valor';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { RepositorioDevengos } from '../../dominio/repositorios/repositorio-devengos';
import { ConsultaAsistenciasPuerto } from '../../aplicacion/puertos/consulta-asistencias.puerto';
import { ConsultarInformacionPropiaCasoDeUso } from '../../aplicacion/consultas/consultar-informacion-propia.caso-de-uso';
import { ErrorAccesoDenegado } from '../../dominio/errores';

describe('T09 — Aplicación: ConsultarInformacionPropiaCasoDeUso (PER-UC-010)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';
    const empleadoId = '018f2d5c-9c76-7889-b88d-71b34fa36502';

    const contextoPropio: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-tarefero-1',
        empleadoId,
        roles: ['TAREFERO'],
        permisos: ['PER-UC-010'],
        empresaId,
    };

    let repoEmpleados: jest.Mocked<RepositorioEmpleados>;
    let consultaAsistencias: jest.Mocked<ConsultaAsistenciasPuerto>;
    let repoRemuneraciones: jest.Mocked<RepositorioRemuneraciones>;
    let repoDevengos: jest.Mocked<RepositorioDevengos>;
    let casoDeUso: ConsultarInformacionPropiaCasoDeUso;

    beforeEach(() => {
        repoEmpleados = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue({
                id: new IdentificadorUuid(empleadoId),
                empresaId: new IdentificadorUuid(empresaId),
                nombre: { valor: 'Juan' },
                apellido: { valor: 'Perez' },
                documento: { numero: '20304050', tipo: 'DNI' },
                estado: 'ACTIVO',
            } as any),
            buscarPorDocumento: jest.fn().mockResolvedValue(null),
            contarActivos: jest.fn().mockResolvedValue(1),
        };

        consultaAsistencias = {
            listar: jest.fn().mockResolvedValue([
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
            ]),
            obtenerPorId: jest.fn().mockResolvedValue(null),
            obtenerPorEmpleadoYFecha: jest.fn().mockResolvedValue(null),
            obtenerHistorial: jest.fn().mockResolvedValue([]),
        };

        repoRemuneraciones = {
            guardarConfiguracion: jest.fn().mockResolvedValue(undefined),
            buscarConfiguracionPorEmpleado: jest.fn().mockResolvedValue(
                ConfiguracionRemuneracion.crear({
                    id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36510'),
                    empresaId: new IdentificadorUuid(empresaId),
                    empleadoId: new IdentificadorUuid(empleadoId),
                    modalidad: ModalidadRemuneracion.POR_HORA,
                    montoBase: new Dinero('3500.00', 'ARS'),
                }),
            ),
            guardarTarifa: jest.fn().mockResolvedValue(undefined),
            buscarTarifaPorId: jest.fn().mockResolvedValue(null),
            listarTarifasActivas: jest.fn().mockResolvedValue([]),
        };

        repoDevengos = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
            buscarPorEmpleadoYPeriodo: jest.fn().mockResolvedValue(null),
            listarPorEmpleado: jest.fn().mockResolvedValue([
                DevengoBruto.crear({
                    id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36520'),
                    empresaId: new IdentificadorUuid(empresaId),
                    empleadoId: new IdentificadorUuid(empleadoId),
                    periodo: '2025-05',
                    fechaCalculo: new FechaCivil('2025-05-31'),
                    componentes: [
                        ComponenteDevengo.crear({
                            tipo: TipoComponenteDevengo.POR_HORA,
                            descripcion: 'Horas trabajadas',
                            cantidad: 160,
                            valorUnitario: new Dinero('3500.00', 'ARS'),
                            origen: OrigenVersionado.crear({
                                modulo: 'PER',
                                tipoHecho: 'ASISTENCIA',
                                idHecho: '018f2d5c-9c76-7889-b88d-71b34fa36530',
                                versionHecho: 1,
                            }),
                        }),
                    ],
                }),
            ]),
        };

        casoDeUso = new ConsultarInformacionPropiaCasoDeUso(repoEmpleados, consultaAsistencias, repoRemuneraciones, repoDevengos);
    });

    it('@PER-UC-010: debe devolver el resumen consolidado de información laboral propia', async () => {
        const res = await casoDeUso.ejecutar(contextoPropio);

        expect(res.empleado.id).toBe(empleadoId);
        expect(res.empleado.nombreCompleto).toBe('Juan Perez');
        expect(res.remuneracion?.modalidad).toBe('POR_HORA');
        expect(res.remuneracion?.montoBase?.monto).toBe('3500.00');
        expect(res.asistenciasRecientes).toHaveLength(1);
        expect(res.devengos).toHaveLength(1);
        expect(res.devengos[0].totalBruto.monto).toBe('560000.00');
    });

    it('debe rechazar si el contexto no tiene un empleadoId asociado', async () => {
        const contextoSinEmpleado: ContextoSolicitud = {
            ...contextoPropio,
            empleadoId: undefined,
        };

        await expect(casoDeUso.ejecutar(contextoSinEmpleado)).rejects.toThrow(ErrorAccesoDenegado);
    });
});
